// Recomputes the Clythea Proof Merkle root from the public leaves and compares it with latest.json.
// Usage: node verify.mjs   (Node 18+, no dependencies)
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const sha = (b) => createHash('sha256').update(b).digest();
const pub = JSON.parse(readFileSync(new URL('./latest.json', import.meta.url), 'utf8'));
const res = await fetch('https://proof.clythea.com/v1/anchor/leaves?as_of=' + encodeURIComponent(pub.as_of));
const data = await res.json();
const ids = data.leaves.map((l) => l.id);
if (ids.join() !== [...ids].sort().join()) throw new Error('leaves are not sorted by id');
let level = data.leaves.map((l) => {
  const d = sha(l.record); // record = id:url_key:captured_at:text_sha256:raw_sha256
  if (d.toString('hex') !== l.leaf) throw new Error('leaf digest mismatch for ' + l.id);
  return d;
});
if (!level.length) level = [sha('')];
while (level.length > 1) {
  const next = [];
  for (let i = 0; i < level.length; i += 2) next.push(sha(Buffer.concat([level[i], level[i + 1] || level[i]])));
  level = next;
}
const root = level[0].toString('hex');
const ok = root === pub.root && data.leaves.length === pub.leaf_count && data.root === pub.root;
console.log(ok ? 'VERIFIED: root matches' : 'MISMATCH: computed ' + root + ' published ' + pub.root);
console.log('leaves: ' + data.leaves.length + '  root: ' + root + '  as_of: ' + pub.as_of);
process.exit(ok ? 0 : 1);
