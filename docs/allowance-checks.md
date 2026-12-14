# Token allowance checks

An action is eligible only for the current payer, chain, token, spender and
required amount in base units. The spend amount and the amount requested in
an approval transaction may differ. Keep the application's existing rules.

| State | Inputs and reader | Behaviour |
|---|---|---|
| Edit | Controlled input and debounced value | Derive pending from inequality. Clearing the input clears pending. Returning to the same amount needs no timer transition. |
| Read | Active wallet and contract query | The key includes chain, payer, token, spender and required amount. Ignore in-flight, paused, placeholder and failed results for spending. |
| Retry | Existing action button | Retry reads only. Never request a signature on a failed allowance read. |
| Approval | Receipt and contract query | A confirmation triggers a refreshed read. Only a current sufficient balance enables spending. A zero allowance requires approval. |
| Context change | Wallet, network or token selection | Reject the old result immediately. A delayed confirmation cannot authorize a different intent. |

A receipt advances the generation for Savings deposits, Rewards and Expert staking,
including inactive amounts and accounts. Results from the previous generation
can finish in the cache without authorizing the next action. A manual retry
starts a fresh generation. Neither operation requests a transaction.
The selected route must match the connected wallet's actual chain even
when no approval is required.

Only the submitting payer, chain, token, spender and amount can display
a successful action. A confirmation remains visible for that action after
it consumes its allowance. The unrelated Upgrade, Revert and position editor
use their own transaction workflows and the normal cache refresh.

The original submission stays reserved in the mounted form while the wallet
prompt or receipt is pending. A receipt read error leaves the hash visible.
The recovery button only reads status on the submitting chain. A wallet
speed-up must preserve sender, nonce, destination, calldata and value and
match the mined receipt. A cancellation never confirms the original action.

One query owns receipt observation for each submitted hash. Its first
verified result refreshes the allowance generation and active balances
through the same query cache callback used by the other receipt readers.

| Phase | Evidence and owner | If the read fails |
|---|---|---|
| In the mounted form | Capture the original transaction when it first reaches the submitting network. Only that submission keeps its nonce and call details. | A missing original cannot authorize an unrelated replacement. |
| Timeout or manual check | Read the exact receipt alongside the original transaction. If the original disappeared, locate the block consuming the saved nonce and verify the mined call and receipt. | Keep the hash and retry status reads only. |
| Speed-up or cancellation | Require matching sender, nonce, block and receipt. Compare destination, input and value to determine whether the call survived. | A changed call or a revert cannot confirm the submitted action. |
| Terminal receipt | The query stays settled across window focus, reconnect and account edits. Only the original identity displays its success. | A later outage cannot reopen the completed action. |

## Wallet and receipt contract

| State | Evidence | Resolution |
|---|---|---|
| Before signing | Chain, account, connector and an unchanged action. Read the account code. | Allow direct accounts, EIP-7702 and a deployed connected Safe. Reject other contract wallets before a signature. |
| Submitted | Start transaction discovery together with the first receipt lookup. Save the direct call when it becomes available. | Every observation attempt has a total 60 second deadline. Signing has no such timer. A retry can only read. |
| Original and replacement | Check the receipt destination. Link a competing transaction to the saved signer and nonce through the block. | Incomplete or conflicting destinations stay pending. A different call can never confirm the submitted action. |
| Delegated nonce consumed externally | Verify the parent and child account nonces against canonical block hashes. Check the complete block excludes both the original and its direct replacement. | Without both checks keep the original pending. Never use the executor nonce as the account nonce. |
| Safe | Resolve the Safe ID through the original connected wallet. Independently verify the executor block and matching Safe execution event. | A queued operation keeps its ID. A failed execution cannot confirm. A cancellation requires a verified nonce transition. |
| Sponsored | Resolve the exact returned hash and require delegation at the canonical block, even when the account first delegates during submission. | Never adopt a sponsor nonce or follow another sponsor hash. A successful outer call needs the expected contract event. |
| Approval | The USDS Approval event binds the owner, spender and amount. | No continuation or success from another allowance. |
| Savings or Expert | The destination vault must emit Deposit for the owner as sender and recipient, with the submitted assets and positive shares. | An unrelated deposit cannot authorize this action. |
| Rewards | The selected rewards contract must emit Staked for this owner and amount. | Missing or competing results stay pending. |
| Completion | Invalidate active balances and advance allowance checks once in the receipt query cache. | A different wallet or amount cannot consume the result. Pending state is scoped to the mounted form. |

Test with a return to the previous input, a clear, zero allowance, a missing
quote, a changed account or network and another spender. No test signs a
transaction.

## Account and receipt identity

Reject an explicitly different transaction chain before retaining the
sender's nonce. If the first readable evidence is the block containing the
original, keep the verified call before checking the execution logs.
Compare hashes as bytes regardless of hexadecimal letter case. The block,
transaction, receipt and events must agree on any supplied transaction
positions. Conflicting evidence remains pending.

Before a signature, reject explicit smart-wallet modes that would deploy
an unsupported contract on first use. The pinned Coinbase SDK exposes
different signer shapes for WalletLink and its smart wallet. The test uses
both installed prototypes. An opaque provider with no account-type signal
and an empty-code address cannot be distinguished from a direct account
in advance. It still needs verified execution evidence after submission.

Eligibility belongs to a signature request. A pending balance check, a
changed allowance, a change of action or a capacity shortfall cancels
the preflight. Restoring the input cannot revive it. An already submitted
hash is tracked independently. A late original lookup can retain validated
nonce evidence for a new attempt without completing an expired observation.
A canonical nonce transition can invalidate either a first delegation or
an existing one.
