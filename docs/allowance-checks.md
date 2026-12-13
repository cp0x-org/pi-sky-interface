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
| Timeout or manual check | Read the exact receipt first. If the original disappeared, locate the block consuming the saved nonce and verify the mined call and receipt. | Keep the hash and retry status reads only. |
| Speed-up or cancellation | Require matching sender, nonce, block and receipt. Compare destination, input and value to determine whether the call survived. | A changed call or a revert cannot confirm the submitted action. |
| Terminal receipt | The query stays settled across window focus, reconnect and account edits. Only the original identity displays its success. | A later outage cannot reopen the completed action. |

Test with a return to the previous input, a clear, zero allowance, a missing
quote, a changed account or network and another spender. No test signs a
transaction.
