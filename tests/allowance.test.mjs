import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const source = readFileSync(new URL('../src/hooks/useAllowanceCheck.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText;
const owner = '0x' + '1'.repeat(40);
const token = '0x' + '2'.repeat(40);
const spender = '0x' + '3'.repeat(40);
const other = '0x' + '4'.repeat(40);

function run(changes = {}, response = {}, account = { address: owner, chainId: 1 }) {
  let query;
  const hooks = {
    useAccount: () => account,
    useReadContract: (args) => {
      query = args;
      return { data: 10n, isSuccess: true, fetchStatus: 'idle', refetch: async () => {}, ...response };
    }
  };
  const exports = {};
  new Function('exports', 'require', js)(exports, (name) => {
    if (name === 'react') return { useSyncExternalStore: (_subscribe, read) => read() };
    return name === 'wagmi' ? hooks : require(name);
  });
  const state = exports.useAllowanceCheck({ owner, token, spender, chainId: 1, input: '10', settled: '10', amount: 10n, ...changes });
  return { ...state, query };
}

test('returning to the settled value, clearing and zero allowance', () => {
  assert.equal(run().isApproved, true);
  assert.equal(run({ input: '12' }).allowanceChecking, true);
  assert.equal(run({ input: '12' }).ready, false);
  assert.equal(run({ input: '10' }).allowanceChecking, false);
  assert.equal(run({ input: '10' }).ready, true);
  assert.equal(run({ input: '' }).allowanceChecking, false);
  assert.equal(run({ input: '' }).ready, false);
  assert.equal(run({}, { data: 0n }).isApproved, false);
  assert.equal(run({}, { data: 0n }).ready, true);
});

test('an older sufficient value during a pending, paused or failed read cannot authorize spending', () => {
  for (const response of [
    { isFetching: true },
    { isPending: true },
    { isPlaceholderData: true },
    { isError: true },
    { data: undefined },
    { fetchStatus: 'paused' }
  ]) {
    const result = run({}, response);
    assert.equal(result.isApproved, false);
    assert.equal(result.ready, false);
  }
  assert.equal(run({}, { isError: true }).allowanceError, true);
});

test('every identity and amount change is part of the query', () => {
  const { query } = run();
  assert.equal(query.chainId, 1);
  assert.equal(query.address, token);
  assert.deepEqual(query.args, [owner, spender]);
  assert.equal(query.query.enabled, true);
  for (const change of [{ owner: other }, { spender: other }, { token: other }, { amount: 11n }, { chainId: 10 }]) {
    const account = { address: change.owner ?? owner, chainId: change.chainId ?? 1 };
    const candidate = run(change, {}, account);
    assert.notEqual(candidate.query.scopeKey, query.scopeKey);
  }
  assert.equal(run({ amount: 11n }).isApproved, false);
  assert.equal(run({ owner: other }).ready, false);
  assert.equal(run({ chainId: 10 }).ready, false);
  assert.equal(run({ spender: '' }).ready, false);
  assert.equal(run({ amount: 0n }).ready, false);
});

test('approval-free routes still respect edits', () => {
  assert.equal(run({ required: false }).isApproved, true);
  assert.equal(run({ required: false }).query.query.enabled, false);
  assert.equal(run({ required: false, input: '12' }).ready, false);
});

import { QueryClient } from '@tanstack/react-query';
import { readContractQueryKey } from 'wagmi/query';

function runtime() {
  let request;
  let response;
  const hooks = {
    useAccount: () => ({ address: owner, chainId: 1 }),
    useReadContract: (args) => {
      request = args;
      return { ...response, refetch: async () => {} };
    }
  };
  const exports = {};
  const resolve = (name) => {
    if (name === 'wagmi') return hooks;
    if (name === 'react') return { useSyncExternalStore: (_subscribe, read) => read() };
    return require(name);
  };
  new Function('exports', 'require', js)(exports, resolve);
  return (amount, result = {}) => {
    response = result;
    const state = exports.useAllowanceCheck({
      owner,
      token,
      spender,
      chainId: 1,
      input: String(amount),
      settled: String(amount),
      amount
    });
    return { ...state, key: readContractQueryKey(request) };
  };
}

test('receipt refresh isolates every previous amount, including unfinished first reads', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const read = runtime();
  const old = read(100n);
  const before = read(80n);
  let finish;
  const pending = new Promise((done) => {
    finish = done;
  });
  const previous = client.fetchQuery({ queryKey: old.key, queryFn: () => pending });
  await before.refetchAllowance();
  const after = read(80n);
  const current = read(100n);
  finish(100n);
  await previous;
  assert.notDeepEqual(current.key, old.key);
  assert.notDeepEqual(after.key, before.key);
  assert.equal(client.getQueryData(current.key), undefined);
  await client.fetchQuery({ queryKey: current.key, queryFn: async () => 20n });
  assert.equal(read(100n, { data: client.getQueryData(current.key), isSuccess: true }).isApproved, false);
  assert.equal(after.refetchAllowance, before.refetchAllowance);
  client.clear();
});

test('an approval-free route requires its own selected chain', () => {
  assert.equal(run({ required: false, chainId: 42161 }, {}, { address: owner, chainId: 137 }).ready, false);
  assert.equal(run({ required: false, chainId: undefined }).ready, false);
});

test('a completed operation belongs to its exact submission while the original network remains observable', () => {
  const code = readFileSync(new URL('../src/hooks/useAllowanceTransaction.ts', import.meta.url), 'utf8');
  const api = {};
  const account = { address: owner, chainId: 1 };
  let state, sent, receipt, observed;
  const writer = {
    writeContract: (args, callbacks) => {
      sent = args;
      callbacks.onSettled();
    }
  };
  const mocks = {
    react: {
      useState: () => [
        state,
        (v) => {
          state = v;
        }
      ],
      useRef: (v) => ({ current: v })
    },
    wagmi: {
      useAccount: () => account,
      useWriteContract: () => writer,
      usePublicClient: () => undefined,
      useWaitForTransactionReceipt: (opts) => {
        observed = opts;
        return receipt ?? {};
      }
    }
  };
  new Function(
    'exports',
    'require',
    ts.transpileModule(code, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
    }).outputText
  )(api, (name) => mocks[name] ?? require(name));
  const read = (who = owner, amount = 10n, dest = spender, settled = true) => {
    account.address = who;
    const identity = [account.chainId, who, token, dest, amount].join(':');
    return api.useAllowanceTransaction(identity, account.chainId, settled);
  };
  read().writeContract({ address: spender, functionName: 'deposit' });
  assert.equal(sent.account, owner);
  assert.equal(sent.chainId, 1);
  writer.data = '0x' + 'a'.repeat(64);
  receipt = { isSuccess: true, data: { transactionHash: writer.data, status: 'success' } };
  assert.equal(read(other).txState, 'idle');
  assert.equal(read(owner, 11n).isTxConfirmed, false);
  assert.equal(read(owner, 10n, other).isTxConfirmed, false);
  assert.equal(read(owner, 10n, spender, false).isTxConfirmed, false);
  account.chainId = 8453;
  assert.equal(read().isTxConfirmed, false);
  assert.equal(observed.chainId, 1);
  account.chainId = 1;
  assert.equal(read().isTxConfirmed, true);
  receipt.data.status = 'reverted';
  assert.equal(read().isTxConfirmed, false);
  receipt.data.status = 'success';
  receipt.data.transactionHash = '0x' + 'b'.repeat(64);
  assert.equal(read().isTxConfirmed, false);
});

function trackedAction() {
  const source = readFileSync(new URL('../src/hooks/useAllowanceTransaction.ts', import.meta.url), 'utf8');
  const api = {};
  let state,
    waiting,
    reads = 0;
  const signing = { current: false },
    writes = [];
  const original = '0x' + 'a'.repeat(64),
    replacement = '0x' + 'b'.repeat(64),
    blockHash = '0x' + 'd'.repeat(64);
  const account = { address: owner, chainId: 1 };
  const writer = {
    writeContract: (request, callbacks) => {
      writes.push(request);
      writer.data = original;
      callbacks.onSettled();
    },
    reset: () => {
      writer.data = undefined;
    }
  };
  const receipt = {
    isError: false,
    isSuccess: false,
    isFetching: false,
    refetch: async () => {
      reads++;
    }
  };
  const client = {
    chain: { id: 1 },
    getTransactionReceipt: async () => {
      throw Error('not available');
    }
  };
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
    wagmi: {
      useAccount: () => account,
      useWriteContract: () => writer,
      usePublicClient: () => client,
      useWaitForTransactionReceipt: (opts) => {
        waiting = opts;
        return receipt;
      }
    }
  };
  new Function(
    'exports',
    'require',
    ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
  )(api, (n) => mocks[n] ?? require(n));
  const read = () => api.useAllowanceTransaction([account.chainId, account.address, token, spender, 10n].join(':'), account.chainId, true);
  const write = () => read().writeContract({ address: spender, functionName: 'deposit' });
  write();
  read();
  const tx = { hash: original, from: owner, to: spender, nonce: 3, value: 0n, input: '0x1234' };
  const mined = { transactionHash: replacement, status: 'success', blockNumber: 20n, blockHash, from: owner };
  const event = {
    replacedTransaction: tx,
    transaction: { ...tx, hash: replacement, blockNumber: 20n, blockHash },
    transactionReceipt: mined,
    reason: 'repriced'
  };
  return {
    read,
    write,
    account,
    writer,
    receipt,
    client,
    original,
    replacement,
    writes,
    event,
    getReads: () => reads,
    replace: () => waiting.onReplaced(event)
  };
}

test('a receipt lookup error keeps the submitted hash and retry is read-only', async () => {
  const s = trackedAction();
  s.receipt.isError = true;
  const pending = s.read();
  assert.equal(pending.txHash, s.original);
  assert.equal(pending.txState, 'submitted');
  pending.resetTx();
  s.write();
  assert.equal(s.writes.length, 1);
  await pending.checkReceipt();
  assert.equal(s.getReads(), 1);
  assert.equal(s.writes.length, 1);
  Object.assign(s.receipt, { isSuccess: true, isError: false, data: { status: 'success', transactionHash: s.original } });
  assert.equal(s.read().isTxConfirmed, true);
});

test('changing accounts cannot overwrite the pending mutation before its outcome', () => {
  const s = trackedAction();
  s.account.address = other;
  s.write();
  assert.equal(s.writes.length, 1);
  s.account.address = owner;
  s.write();
  assert.equal(s.writes.length, 1);
  assert.equal(s.read().txHash, s.original);
});

test('a replacement must have the same sender, nonce, destination, value and calldata to confirm', () => {
  for (const patch of [
    {},
    { from: other },
    { nonce: 4 },
    { to: other },
    { value: 1n },
    { input: '0x' },
    { hash: other },
    { blockNumber: 19n }
  ]) {
    const s = trackedAction();
    Object.assign(s.event.transaction, patch);
    s.replace();
    Object.assign(s.receipt, { isSuccess: true, data: s.event.transactionReceipt });
    assert.equal(s.read().isTxConfirmed, Object.keys(patch).length === 0);
  }
  for (const reason of ['cancelled', 'replaced']) {
    const s = trackedAction();
    s.event.reason = reason;
    s.event.transaction.to = owner;
    s.event.transaction.input = '0x';
    s.replace();
    Object.assign(s.receipt, { isSuccess: true, data: s.event.transactionReceipt });
    assert.equal(s.read().isTxConfirmed, false);
    assert.equal(s.read().txState, 'error');
  }
});
