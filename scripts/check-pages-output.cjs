/* Compare the real GitHub Pages/Jekyll build to the independently checked production package. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const actual = path.resolve(root, process.argv[2] || '_site');
assert.ok(actual !== root && actual.startsWith(root + path.sep), 'Pages output must be an isolated directory');
execFileSync(process.execPath, [path.join(__dirname, 'build-production.cjs'), '--check'], { cwd: root, stdio: 'inherit' });
function inventory(dir, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    assert.ok(!entry.isSymbolicLink(), 'Unexpected symlink in Pages output');
    const relative = prefix + entry.name;
    return entry.isDirectory() ? inventory(path.join(dir, entry.name), relative + '/') : [relative];
  }).sort();
}
const expectedFiles = inventory(dist);
assert.deepEqual(inventory(actual), expectedFiles, 'Pages must publish exactly the reviewed package, without development assets');
for (const file of expectedFiles) {
  const hash = location => crypto.createHash('sha256').update(fs.readFileSync(location)).digest('hex');
  assert.equal(hash(path.join(actual, file)), hash(path.join(dist, file)), 'Pages changed production bytes: ' + file);
}
console.log('PASS real Pages output: all ' + expectedFiles.length + ' files match the reviewed production package byte for byte');
