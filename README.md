# Clythea Proof public anchor log

Daily SHA-256 Merkle root anchors for [Clythea Proof](https://proof.clythea.com), a sealed ledger of AI and SaaS pricing, limits and terms changes for people and AI agents.

Every capture Clythea Proof makes (a pricing, limits, terms or privacy page, fetched by its own server) is sealed with a SHA-256 hash of the readable text and of the raw response. Each capture becomes one leaf of a Merkle tree. The root of that tree is committed here once a day. Because a git commit carries a public timestamp, anyone can later prove that the ledger had exactly this content on that day and was not rewritten afterwards.

## Files

- `anchors/YYYY-MM-DD.json`: the anchor for one day (root, leaf count, as-of time, latest hash of every tracked vendor page).
- `latest.json`: always the newest anchor. The Clythea Proof API reads it and shows it on https://proof.clythea.com/v1/anchor.
- `verify.mjs`: a dependency-free Node script that recomputes the root from the public leaves.

## Leaf and tree definition

- Leaf record: `id:url_key:captured_at:text_sha256:raw_sha256` (UTF-8 text).
- Leaf digest: SHA-256 of the record.
- Leaves are sorted by snapshot id ascending.
- Parent digest: SHA-256 of left (32 bytes) followed by right (32 bytes). A node without a sibling is paired with itself.
- An empty tree has the root SHA-256 of the empty string.

## Verify an anchor

You need Node 18 or newer.

~~~bash
git clone https://github.com/newcleanshare/clythea-proof-log
cd clythea-proof-log
node verify.mjs
~~~

Expected output:

~~~
VERIFIED: root matches
~~~

The script downloads https://proof.clythea.com/v1/anchor/leaves?as_of=<as_of from latest.json>, checks every leaf digest, rebuilds the tree and compares the result with the root in latest.json. To check an older day, copy that day's file over latest.json and run it again.

## Verify a single snapshot

1. Open https://proof.clythea.com/v1/snapshot/<id> and note `text_sha256`.
2. Run `curl -s https://proof.clythea.com/s/<id>/text | shasum -a 256` and compare the digest.

## What this does and does not prove

It proves what the Clythea Proof server received from a public URL at the moment of capture and that the ledger was not changed afterwards. It does not prove who wrote the page and it is not legal advice.

## Links

- Site: https://proof.clythea.com
- MCP server: https://proof.clythea.com/mcp
- OpenAPI: https://proof.clythea.com/openapi.json
- llms.txt: https://proof.clythea.com/llms.txt
