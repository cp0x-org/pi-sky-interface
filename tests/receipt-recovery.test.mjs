import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { QueryCache, QueryClient, QueryObserver } from '@tanstack/react-query';
import { encodeAbiParameters, encodeEventTopics, parseAbiItem, TransactionNotFoundError, TransactionReceiptNotFoundError } from 'viem';
import { waitForTransactionReceipt } from 'viem/actions';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const owner = '0x' + '1'.repeat(40),
  spender = '0x' + '2'.repeat(40);
const hash = '0x' + 'a'.repeat(64),
  other = '0x' + 'b'.repeat(64),
  blockHash = '0x' + 'c'.repeat(64);
const tick = () => new Promise((done) => setImmediate(done));
const compile = (path, mocks) => {
  const out = {};
  const source = readFileSync(new URL('../src/' + path + '.ts', import.meta.url), 'utf8');
  new Function(
    'exports',
    'require',
    ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
  )(
    out,
    (n) =>
      mocks[n] ?? (n.startsWith('utils/') ? compile(n, mocks) : n.startsWith('./') ? compile('utils/' + n.slice(2), mocks) : require(n))
  );
  return out;
};

const names = { stake: [10n, 1], deposit: [10n, owner, 1], approve: [spender, 10n] };
const marker = '0xef0100' + spender.slice(2);
const executor = '0x' + '3'.repeat(40);
function event(address, signature, args, logIndex = 0) {
  const abi = parseAbiItem('event ' + signature);
  const fields = abi.inputs.filter((row) => !row.indexed);
  return {
    address,
    topics: encodeEventTopics({ abi: [abi], eventName: abi.name, args }),
    data: encodeAbiParameters(
      fields,
      fields.map((row) => args[row.name])
    ),
    transactionHash: hash,
    blockHash,
    blockNumber: 20n,
    removed: false,
    logIndex
  };
}
function product(kind, amount = 10n) {
  if (kind === 'deposit')
    return event(spender, 'Deposit(address indexed sender,address indexed owner,uint256 assets,uint256 shares)', {
      sender: owner,
      owner,
      assets: amount,
      shares: 8n
    });
  if (kind === 'stake') return event(spender, 'Staked(address indexed user,uint256 amount)', { user: owner, amount });
  return event(spender, 'Approval(address indexed owner,address indexed spender,uint256 value)', { owner, spender, value: amount });
}

function scenario(t, { immediate = false, cancel = false, code = '0x', kind = 'deposit', safe = false } = {}) {
  let writes = 0,
    refreshes = 0,
    reads = 0,
    observed = 0,
    propagated = immediate,
    gotOriginal = true,
    state;
  let safeResponse = { id: hash, status: 100, chainId: '0x1' };
  const provider = {
    request: async ({ method }) => {
      if (method === 'eth_accounts') return [owner];
      if (method === 'eth_chainId') return '0x1';
      if (method === 'wallet_getCallsStatus') return safeResponse;
      throw Error('unsupported wallet request');
    }
  };
  const connector = { id: safe ? 'safe' : 'injected', type: safe ? 'safe' : 'injected', getProvider: async () => provider };
  const notices = [];
  const account = { address: owner, chainId: 1, isConnected: true, connector };
  const source = { from: owner, to: spender, nonce: 3, hash, input: '0x1234', value: 0n, blockNumber: null, blockHash: null };
  const tx = { ...source, hash: other, blockHash, blockNumber: 20n, ...(cancel ? { to: owner, input: '0x' } : {}) };
  const receipt = {
    from: owner,
    to: tx.to,
    logs: [],
    contractAddress: null,
    status: 'success',
    transactionHash: other,
    blockHash,
    blockNumber: 20n
  };
  const client = {
    uid: 'observation-' + t.name,
    chain: { id: 1 },
    getChainId: async () => 1,
    request: async ({ method, params }) => {
      assert.equal(method, 'eth_getCode');
      assert.equal(params[0], owner);
      if (params[1] === 'latest') return code;
      assert.deepEqual(params[1], { blockHash, requireCanonical: true });
      return marker;
    },
    getTransaction: async () => {
      reads++;
      if (!gotOriginal) throw new TransactionNotFoundError({ hash });
      return source;
    },
    getTransactionReceipt: async ({ hash: asked }) => {
      if (propagated && asked === other) return receipt;
      throw new TransactionReceiptNotFoundError({ hash: asked });
    },
    getBlockNumber: async () => (propagated ? 30n : 19n),
    getTransactionCount: async ({ blockNumber }) => (propagated && (blockNumber == null || blockNumber >= 20n) ? 4 : 3),
    getBlock: async ({ blockNumber }) => ({
      number: blockNumber,
      hash: blockHash,
      transactions: propagated && blockNumber === 20n ? [tx] : []
    }),
    watchBlockNumber: ({ onBlockNumber }) => {
      observed++;
      queueMicrotask(() => onBlockNumber(propagated ? 20n : 19n));
      return () => {};
    }
  };
  const writer = {
    writeContractAsync: async () => {
      writes++;
      return hash;
    },
    writeContract(_req, cb) {
      writes++;
      writer.data = hash;
      cb.onSettled();
    },
    reset() {}
  };
  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onSuccess: (_, q) => {
        assert.equal(q.queryKey[0], 'waitForTransactionReceipt');
        if (q.state.dataUpdateCount === 1) refreshes++;
      }
    }),
    defaultOptions: { queries: { gcTime: Infinity } }
  });
  let observer, stop;
  const useQuery = (opts) => {
    if (!observer) {
      observer = new QueryObserver(queryClient, opts);
      stop = observer.subscribe(() => {});
    } else observer.setOptions(opts);
    return observer.getCurrentResult();
  };
  t.after(() => {
    stop?.();
    queryClient.clear();
  });
  const signing = { current: false };
  let dependencies,
    dispose,
    eligible = true;
  const mocks = {
    react: {
      useState: () => [
        state,
        (v) => {
          state = typeof v === 'function' ? v(state) : v;
        }
      ],
      useEffect: () => {},
      useLayoutEffect: (mount, next) => {
        if (!dependencies || next.some((v, i) => dependencies[i] !== v)) {
          dispose?.();
          dispose = mount();
          dependencies = next;
        }
      },
      useRef: () => signing
    },
    '@tanstack/react-query': { useQuery },
    'viem/actions': { waitForTransactionReceipt },
    'utils/snackbar': { dispatchError: (msg) => notices.push(msg) },
    'react-intl': { useIntl: () => ({ formatMessage: (m) => m.id }) },
    'wagmi/actions': { getAccount: () => account },
    wagmi: { useConfig: () => ({}), useAccount: () => account, usePublicClient: () => client, useWriteContract: () => writer }
  };
  const { useAllowanceTransaction } = compile('hooks/useAllowanceTransaction', mocks);
  const read = () => useAllowanceTransaction('fixture', 1, true, eligible);
  const submit = () => read().writeContract({ address: spender, functionName: kind, args: names[kind] });
  void Promise.resolve(submit()).then(read);
  read();
  return {
    read,
    client,
    tx,
    source,
    receipt,
    account,
    queryClient,
    writer,
    setEligibility: (value) => {
      eligible = value;
      read();
    },
    submit,
    notices,
    setStatus: (value) => {
      safeResponse = value;
    },
    counts: () => ({ reads, writes, refreshes, observed }),
    replace: () => {
      gotOriginal = false;
      propagated = true;
    }
  };
}
async function timeout(t, s) {
  await tick();
  assert.ok(s.counts().reads > 0);
  t.mock.timers.tick(61000);
  await tick();
  assert.equal(s.read().txState, 'submitted');
  assert.equal(typeof s.read().checkReceipt, 'function');
}
for (const cancel of [false, true]) {
  test('recover a mined ' + (cancel ? 'cancellation' : 'speed-up') + ' after a receipt timeout without the original hash', async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const s = scenario(t, { cancel });
    await timeout(t, s);
    s.replace();
    void s.read().checkReceipt();
    await tick();
    assert.equal(s.read().txState, cancel ? 'error' : 'confirmed');
    assert.equal(s.counts().writes, 1);
    assert.equal(s.counts().refreshes, 1);
  });
}
test('manual recovery uses an available original receipt when polling is unavailable', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = scenario(t);
  await timeout(t, s);
  s.client.getTransactionReceipt = async () => ({ ...s.receipt, transactionHash: hash });
  s.client.getTransaction = async () => {
    throw Error('cannot read transaction');
  };
  s.client.watchBlockNumber = () => () => {};
  void s.read().checkReceipt();
  await tick();
  assert.equal(s.read().txState, 'confirmed');
  assert.equal(s.counts().refreshes, 1);
  assert.equal(s.counts().writes, 1);
});
test('a terminal replacement is stable through focus and reconnect', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = scenario(t, { immediate: true });
  await tick();
  assert.equal(
    s.queryClient
      .getQueryCache()
      .getAll()
      .find((q) => q.state.error)?.state.error?.name,
    undefined
  );
  assert.equal(s.read().txState, 'confirmed');
  s.replace();
  const before = s.counts();
  s.queryClient.getQueryCache().onFocus();
  s.queryClient.getQueryCache().onOnline();
  await tick();
  assert.deepEqual(s.counts(), before);
  assert.equal(s.read().txState, 'confirmed');
});

for (const [name, patch, status] of [
  ['unrelated sender', { from: spender }, 'submitted'],
  ['another nonce', { nonce: 4 }, 'submitted'],
  ['another destination', { to: owner }, 'error'],
  ['missing destination', { to: undefined }, 'submitted'],
  ['different value', { value: 1n }, 'error'],
  ['different call', { input: '0x' }, 'error'],
  ['wrong hash', { hash: spender }, 'submitted'],
  ['other height', { blockNumber: 19n }, 'submitted'],
  ['conflicting block', { blockHash: hash }, 'submitted']
]) {
  test('a recovered transaction cannot confirm the original with ' + name, async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const s = scenario(t);
    await timeout(t, s);
    s.replace();
    Object.assign(s.tx, patch);
    if (patch.to) s.receipt.to = patch.to;
    await s.read().checkReceipt();
    assert.equal(s.read().txState, status);
    assert.equal(s.counts().writes, 1);
    assert.equal(s.counts().refreshes, status === 'submitted' ? 0 : 1);
  });
}

test('manual checks cannot confirm foreign receipts or skip the original network', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = scenario(t);
  await timeout(t, s);
  for (const patch of [{ transactionHash: other }, { from: spender }, { status: 'pending' }, { blockHash: '0x' }, {}]) {
    const wrongNetwork = Object.keys(patch).length === 0;
    s.client.getChainId = async () => (wrongNetwork ? 8453 : 1);
    s.client.getTransactionReceipt = async () => ({ ...s.receipt, transactionHash: hash, ...patch });
    await s.read().checkReceipt();
    assert.equal(s.read().txState, 'submitted');
    assert.equal(s.counts().refreshes, 0);
  }
  s.client.getChainId = async () => 1;
  s.client.getTransactionReceipt = async () => ({ ...s.receipt, transactionHash: hash, status: 'reverted' });
  await s.read().checkReceipt();
  assert.equal(s.read().txState, 'error');
  assert.equal(s.counts().writes, 1);
});

test('lost block notifications cannot hide a readable original before a speed-up', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = scenario(t);
  s.client.watchBlockNumber = () => () => {};
  await timeout(t, s);
  s.replace();
  await s.read().checkReceipt();
  assert.equal(s.read().txState, 'confirmed');
  assert.equal(s.read().txHash, other);
});

test('a slow initial receipt cannot hide a transaction before a speed-up', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = scenario(t);
  const read = s.client.getTransactionReceipt;
  s.client.getTransactionReceipt = () => new Promise(() => {});
  await timeout(t, s);
  s.replace();
  s.client.getTransactionReceipt = read;
  await s.read().checkReceipt();
  assert.equal(s.read().txState, 'confirmed');
});

test('the entire recovery attempt has one deadline and retains the original proof', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const s = scenario(t);
  await timeout(t, s);
  s.replace();
  const count = s.client.getTransactionCount;
  s.client.getTransactionCount = async (opts) => {
    await new Promise((done) => setTimeout(done, 9000));
    return count(opts);
  };
  void s.read().checkReceipt();
  await tick();
  for (let i = 0; i < 7; i++) {
    t.mock.timers.tick(9000);
    await tick();
  }
  assert.equal(s.read().txState, 'submitted');
  assert.equal(typeof s.read().checkReceipt, 'function');
  s.client.getTransactionCount = count;
  await s.read().checkReceipt();
  assert.equal(s.read().txState, 'confirmed');
  assert.equal(s.counts().writes, 1);
});

for (const [label, to, received, created, expected] of [
  ['formatted missing address', null, spender, null, 'submitted'],
  ['contradictory destination', spender, owner, null, 'submitted'],
  ['incomplete creation', null, null, null, 'submitted'],
  ['verified creation', null, null, executor, 'error']
]) {
  test('reject ambiguous replacement evidence for ' + label, async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const s = scenario(t);
    await timeout(t, s);
    s.replace();
    s.tx.to = to;
    s.receipt.to = received;
    s.receipt.contractAddress = created;
    await s.read().checkReceipt();
    assert.equal(s.read().txState, expected);
  });
}

test('unrecognized contracts are rejected before requesting a signature', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = scenario(t, { code: '0x6000' });
  await tick();
  assert.equal(s.counts().writes, 0);
  assert.equal(s.read().txState, 'idle');
  assert.ok(s.notices.includes('common.walletUnsupported'));
});

for (const kind of ['approve', 'deposit', 'stake']) {
  for (const path of ['initial', 'delegated', 'delegated direct', 'safe']) {
    test(path + ' ' + kind + ' requires a verified product event for the exact account', async (t) => {
      t.mock.timers.enable({ apis: ['setTimeout'] });
      const safe = path === 'safe',
        direct = path === 'delegated direct';
      const who = direct ? owner : executor;
      const s = scenario(t, { kind, code: safe ? '0x6000' : path === 'initial' ? '0x' : marker, safe });
      const candidate = safe ? other : hash;
      const tx = { ...s.tx, hash: candidate, from: who };
      const row = { ...s.receipt, transactionHash: candidate, from: who, logs: [] };
      const application = product(kind);
      application.transactionHash = candidate;
      const outcome = event(owner, 'ExecutionSuccess(bytes32 indexed txHash,uint256 payment)', { txHash: hash, payment: 0n }, 1);
      outcome.transactionHash = candidate;
      let attempts = 0;
      s.client.getTransaction = async () => tx;
      s.client.getTransactionReceipt = async ({ hash: asked }) => {
        assert.equal(asked, candidate);
        attempts++;
        return row;
      };
      s.client.getBlock = async () => ({ number: 20n, hash: blockHash, transactions: [tx] });
      if (safe)
        s.setStatus({
          id: hash,
          chainId: '0x1',
          status: 200,
          receipts: [{ transactionHash: candidate, blockHash, blockNumber: '0x14', status: '0x1' }]
        });
      row.logs = safe ? [{ ...outcome, logIndex: 0 }] : [];
      await tick();
      assert.equal(s.read().txState, 'submitted');
      assert.equal(s.read().txHash, hash);
      const wrong = { ...product(kind, 11n), transactionHash: candidate };
      for (const invalid of [
        wrong,
        { ...application, removed: true },
        { ...application, address: executor },
        { ...application, transactionHash: blockHash }
      ]) {
        row.logs = safe ? [invalid, outcome] : [invalid];
        await s.read().checkReceipt();
        assert.equal(s.read().txState, 'submitted');
      }
      row.logs = safe ? [application, outcome] : [application];
      await s.read().checkReceipt();
      assert.equal(s.read().txState, 'confirmed');
      assert.equal(s.read().txHash, candidate);
      assert.equal(s.counts().refreshes, 1);
      assert.equal(s.counts().writes, 1);
      assert.ok(attempts > 0);
    });
  }
}

test('a delayed wallet prompt outlives the read deadline without resubmission', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const s = scenario(t);
  let prompts = 0,
    release;
  s.writer.writeContractAsync = () => {
    prompts++;
    return new Promise((done) => {
      release = done;
    });
  };
  await tick();
  t.mock.timers.tick(120_000);
  await tick();
  assert.equal(s.read().txState, 'submitted');
  assert.equal(s.read().checkReceipt, undefined);
  await s.submit();
  assert.equal(prompts, 1);
  s.client.getTransactionReceipt = async () => ({ ...s.receipt, transactionHash: hash });
  release(hash);
  await tick();
  assert.equal(s.read().txState, 'confirmed');
});

test('a wallet change during preflight cancels the signature request', async (t) => {
  const s = scenario(t);
  s.account.address = executor;
  await tick();
  assert.equal(s.counts().writes, 0);
  assert.equal(s.read().txState, 'idle');
});

test('a disputed sponsor observation does not prevent a corrected read of the original', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = scenario(t);
  s.client.getTransaction = async () => ({ ...s.source, from: executor });
  s.client.getTransactionReceipt = async () => ({ ...s.receipt, transactionHash: hash });
  await tick();
  assert.equal(s.read().txState, 'submitted');
  s.client.getTransaction = async () => s.source;
  await s.read().checkReceipt();
  assert.equal(s.read().txState, 'confirmed');
  assert.equal(s.counts().writes, 1);
});

test('the installed Safe provider reports a queue and a failed execution without a second write', async (t) => {
  const wagmi = createRequire(require.resolve('wagmi/connectors'));
  const deps = createRequire(wagmi.resolve('@wagmi/connectors'));
  const { SafeAppProvider } = deps('@safe-global/safe-apps-provider');
  const { TransactionStatus } = deps('@safe-global/safe-apps-sdk');
  const s = scenario(t, { code: '0x6000', safe: true });
  let executed = false;
  const outcome = {
    ...event(owner, 'ExecutionFailure(bytes32 indexed txHash,uint256 payment)', { txHash: hash, payment: 0n }),
    transactionHash: other
  };
  const mined = { ...s.receipt, from: executor, logs: [outcome] };
  const provider = new SafeAppProvider(
    { safeAddress: owner, chainId: 1 },
    {
      txs: {
        getBySafeTxHash: async (id) => {
          assert.equal(id, hash);
          return executed ? { txStatus: TransactionStatus.FAILED, txHash: other } : { txStatus: TransactionStatus.AWAITING_CONFIRMATIONS };
        }
      },
      eth: { getTransactionReceipt: async () => ({ ...mined, gasUsed: '0x1234' }) }
    }
  );
  s.account.connector.getProvider = async () => provider;
  await tick();
  assert.equal(s.read().txState, 'submitted');
  assert.equal(s.read().txHash, hash);
  executed = true;
  s.client.getBlock = async () => ({ number: 20n, hash: blockHash, transactions: [{ ...s.tx, from: executor }] });
  s.client.getTransactionReceipt = async () => mined;
  await s.read().checkReceipt();
  assert.equal(s.read().txState, 'error');
  assert.equal(s.counts().writes, 1);
});

test('Safe cancellation requires the original hash and a canonical nonce transition', async () => {
  const zero = '0x' + '0'.repeat(40);
  const parent = '0x' + 'e'.repeat(64);
  const details = {
    safeAddress: owner,
    txStatus: 'CANCELLED',
    txData: { to: { value: spender }, value: '0', hexData: '0x1234', operation: 0 },
    detailedExecutionInfo: {
      type: 'MULTISIG',
      nonce: 3,
      safeTxHash: hash,
      safeTxGas: '10000',
      baseGas: '0',
      gasPrice: '0',
      gasToken: zero,
      refundReceiver: { value: zero }
    }
  };
  const sdk = {
    default: class {
      txs = { getBySafeTxHash: async () => details };
    }
  };
  const proof = compile('utils/allowanceEvidence', { '@safe-global/safe-apps-sdk': sdk });
  const provider = {
    request: async ({ method }) =>
      method === 'eth_accounts' ? [owner] : method === 'eth_chainId' ? '0x1' : { id: hash, chainId: '0x1', status: 400 }
  };
  const connector = { id: 'safe', type: 'safe', getProvider: async () => provider };
  const client = {
    getChainId: async () => 1,
    getBlockNumber: async () => 20n,
    getBlock: async () => ({
      number: 20n,
      hash: blockHash,
      parentHash: parent,
      transactions: [{ hash: other, blockHash, blockNumber: 20n }]
    }),
    readContract: async ({ functionName, blockNumber }) => (functionName === 'getTransactionHash' ? hash : blockNumber === 20n ? 4n : 3n),
    request: async ({ method, params }) => {
      assert.equal(method, 'eth_call');
      assert.equal(params[1].requireCanonical, true);
      return '0x' + '0'.repeat(63) + (params[1].blockHash === parent ? '3' : '4');
    },
    getLogs: async () => [
      {
        ...event(owner, 'ExecutionSuccess(bytes32 indexed txHash,uint256 payment)', { txHash: other, payment: 0n }),
        transactionHash: other
      }
    ]
  };
  const verify = () =>
    proof.readSafeExecution(client, connector, { owner, chainId: 1, safe: { target: spender, kind: 'stake', amount: 10n } }, hash);
  assert.equal((await verify()).status, 'cancelled');
  client.request = async () => '0x' + '0'.repeat(63) + '4';
  await assert.rejects(verify());
});

for (const code of ['0x', marker])
  test(
    'a ' + (code === '0x' ? 'first' : 'existing') + ' delegated nonce consumed without the original call needs the full canonical block',
    async (t) => {
      t.mock.timers.enable({ apis: ['setTimeout'] });
      const s = scenario(t, { code });
      await timeout(t, s);
      s.replace();
      const parent = '0x' + 'e'.repeat(64);
      s.client.getBlock = async () => ({
        number: 20n,
        hash: blockHash,
        parentHash: parent,
        transactions: [{ ...s.tx, from: executor, transactionIndex: 0 }]
      });
      s.client.request = async ({ method, params }) => {
        assert.equal(method, 'eth_getTransactionCount');
        assert.equal(params[1].requireCanonical, true);
        return params[1].blockHash === parent ? '0x3' : '0x4';
      };
      s.client.getBlockTransactionCount = async () => 2;
      await s.read().checkReceipt();
      assert.equal(s.read().txState, 'submitted');
      s.client.getBlockTransactionCount = async () => 1;
      await s.read().checkReceipt();
      assert.equal(s.read().txState, 'error');
      assert.equal(s.counts().writes, 1);
    }
  );

test('retain a valid direct lookup delivered after the observation has expired', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const s = scenario(t);
  const lookup = s.client.getTransactionReceipt;
  let finish;
  s.client.getTransaction = () =>
    new Promise((done) => {
      finish = done;
    });
  s.client.getTransactionReceipt = () => new Promise(() => {});
  await tick();
  t.mock.timers.tick(61_000);
  await tick();
  assert.equal(typeof s.read().checkReceipt, 'function');
  finish(s.source);
  await tick();
  assert.equal(s.read().txState, 'submitted');
  assert.equal(s.counts().refreshes, 0);
  assert.equal(s.counts().observed, 0);
  s.replace();
  s.client.getTransaction = async () => {
    throw Error('dropped');
  };
  s.client.getTransactionReceipt = lookup;
  void s.read().checkReceipt();
  await tick();
  assert.equal(s.read().txState, 'confirmed');
  assert.equal(s.counts().writes, 1);
});

test('a block with conflicting position or chain cannot confirm the submission', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = scenario(t, { code: marker });
  s.client.getTransaction = async () => ({ ...s.source, chainId: 1 });
  s.client.getTransactionReceipt = async () => ({
    ...s.receipt,
    logs: [{ ...product('deposit'), transactionIndex: 3 }],
    transactionHash: hash,
    transactionIndex: 0
  });
  s.client.getBlock = async () => ({ number: 20n, hash: blockHash, transactions: [{ ...s.tx, hash, transactionIndex: 0 }] });
  await tick();
  assert.equal(s.read().txState, 'submitted');
  s.client.getTransactionReceipt = async () => ({ ...s.receipt, logs: [product('deposit')], transactionHash: hash });
  s.client.getBlock = async () => ({ number: 20n, hash: blockHash, transactions: [{ ...s.tx, hash, chainId: 8453 }] });
  await s.read().checkReceipt();
  assert.equal(s.read().txState, 'submitted');
});

test('the installed Coinbase SDK distinguishes a counterfactual wallet from its direct signer', async () => {
  const { pathToFileURL } = await import('node:url');
  const deps = createRequire(createRequire(require.resolve('wagmi/connectors')).resolve('@wagmi/connectors'));
  const sdk = pathToFileURL(deps.resolve('@coinbase/wallet-sdk'));
  const { SCWSigner } = await import(new URL('./sign/scw/SCWSigner.js', sdk));
  const { WalletLinkSigner } = await import(new URL('./sign/walletlink/WalletLinkSigner.js', sdk));
  const check = async (signer) => {
    const provider = { isCoinbaseWallet: true, signer };
    const connector = { id: 'coinbaseWalletSDK', type: 'coinbaseWallet', getProvider: async () => provider };
    const client = { getChainId: async () => 1, request: async () => '0x' };
    return compile('utils/allowanceEvidence', {}).submissionMode(client, { chainId: 1, owner: owner }, connector);
  };
  assert.equal(await check(Object.create(WalletLinkSigner.prototype)), 'direct');
  await assert.rejects(check(Object.create(SCWSigner.prototype)));
});

test('an invalidated action cannot ask for a signature even if it becomes eligible again', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = scenario(t);
  let finish;
  s.client.request = async () =>
    new Promise((done) => {
      finish = done;
    });
  await tick();
  s.setEligibility(false);
  s.setEligibility(true);
  finish('0x');
  await tick();
  assert.equal(s.counts().writes, 0);
  assert.equal(s.read().txState, 'idle');
});
