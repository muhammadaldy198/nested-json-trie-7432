# nested-json-trie-7432 [![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) [![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/muhammadaldy198/nested-json-trie-7432/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard) [![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/muhammadaldy198/nested-json-trie-7432/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Fastest nested-JSON-to-dotted-CSV flattener for Node 22.

## How it works

One `JSON.parse`, then a single recursive walk per row. A path trie interns
each key segment once, so dotted column names are built once per distinct
path, never per row; a name map merges a dotted key (`"a.b"`) with the nested
path (`a: {b}`) into one column. Cells are formatted during the walk (arrays
via `JSON.stringify`, scalars via `String`, RFC 4180 quoting only when a
comma, quote, LF or CR is present) and stored as flat column/text pairs.
Columns are sorted once with JavaScript's default string order; rows emit
through a dense cell array up to 1024 columns and a sparse-gap comma emitter
above that. The whole CSV is written in one `writeFileSync`.

## Run

`node main.ts` reads the single `.in` file in `/input` and writes the matching
`.out` file in `/output`. No dependencies.

## Verification

All 5 kit examples and 10 replica hidden-kind inputs are byte-exact against
their references; 400 randomized documents match an independent naive oracle.
