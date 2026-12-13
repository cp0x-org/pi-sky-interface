import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { QueryCache, QueryClient, QueryObserver } from '@tanstack/react-query';
import { TransactionNotFoundError, TransactionReceiptNotFoundError } from 'viem';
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
  )(out, (n) => mocks[n] ?? require(n));
  return out;
};

function scenario(t, { immediate = false, cancel = false } = {}) {
  let writes = 0,
    refreshes = 0,
    reads = 0,
    observed = 0,
    propagated = immediate,
    gotOriginal = true,
    state;
  const account = { address: owner, chainId: 1 };
  const source = { from: owner, to: spender, nonce: 3, hash, input: '0x1234', value: 0n, blockNumber: null, blockHash: null };
  const tx = { ...source, hash: other, blockHash, blockNumber: 20n, ...(cancel ? { to: owner, input: '0x' } : {}) };
  const receipt = { from: owner, status: 'success', transactionHash: other, blockHash, blockNumber: 20n };
  const client = {
    uid: 'observation-' + t.name,
    chain: { id: 1 },
    getChainId: async () => 1,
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
  const mocks = {
    react: {
      useState: () => [
        state,
        (v) => {
          state = typeof v === 'function' ? v(state) : v;
        }
      ],
      useRef: () => signing
    },
    '@tanstack/react-query': { useQuery },
    'viem/actions': { waitForTransactionReceipt },
    wagmi: { useAccount: () => account, usePublicClient: () => client, useWriteContract: () => writer }
  };
  const { useAllowanceTransaction } = compile('hooks/useAllowanceTransaction', mocks);
  const read = () => useAllowanceTransaction('fixture', 1, true);
  read().writeContract({ address: spender, functionName: 'deposit' });
  read();
  return {
    read,
    client,
    tx,
    source,
    receipt,
    account,
    queryClient,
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
