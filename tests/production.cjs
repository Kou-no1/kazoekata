/* Release checks are separate from the unchanged complete-source regression suite.
   Exercise the actual artifact and reject extra files, altered bytes and symlinks.
*/
"use strict";
const fs = require("node:fs"), path = require("node:path"), os = require("node:os"), vm = require("node:vm"), assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const {verifyProduction, photoReviewReasons, relativePath, sha256} = require("../scripts/build-production.cjs");
const root = path.resolve(__dirname, ".."), output = path.join(root, "dist");
const read = file => fs.readFileSync(path.join(root, file));
const evaluate = file => { const context = {window: {}}; vm.runInNewContext(fs.readFileSync(file, "utf8"), context, {timeout: 2000}); return JSON.parse(JSON.stringify(context.window)); };
const run = args => execFileSync(process.execPath, [path.join(root, "scripts/build-production.cjs"), ...args], {cwd: root, encoding: "utf8"});
const list = directory => fs.readdirSync(directory, {withFileTypes: true}).flatMap(entry => entry.isDirectory() ? list(path.join(directory, entry.name)).map(file => entry.name + "/" + file) : [entry.name]).sort();
const snapshot = directory => Object.fromEntries(list(directory).map(file => [file, sha256(fs.readFileSync(path.join(directory, file)))]));
const sourcePaths = ["app.js", "data.js", "questions.js", "pwa.js", "sw.js", "example-photos.js", "example-diagrams.js", "example-texts.js", "assets/example-photos/catalog.json", "scripts/report-example-photos.cjs", "scripts/report-example-visuals.cjs", "tests/smoke.cjs", "tests/browser.cjs", "tests/pwa.cjs"];
const before = Object.fromEntries(sourcePaths.map(file => [file, sha256(read(file))]));

const buildResult = JSON.parse(run([]));
assert.equal(buildResult.status, "built");
const manifest = JSON.parse(fs.readFileSync(path.join(output, "production-manifest.json"), "utf8"));
assert.match(manifest.version, /^3\.0\.0-rc10-prod1-[a-f0-9]{12}$/);
assert.match(manifest.sourceSha, /^[a-f0-9]{64}$/);
const catalog = JSON.parse(read("assets/example-photos/catalog.json")).items;
const registered = catalog.filter(item => item.status === "registered");
// Independent eligibility expectation for the current reviewed source catalog.
const expected = registered.filter(item => item.photo.visualReview === "passed" && item.photo.verification === "commons-api-and-reviewed-source" && (!item.photo.additionalRightsReview || item.photo.additionalRightsReview.status === "passed"));
const held = registered.filter(item => !expected.includes(item));
const photos = evaluate(path.join(output, "example-photos.js")).EXAMPLE_PHOTOS;
assert.deepEqual(Object.keys(photos), expected.map(item => item.name));
assert.deepEqual(manifest.counts, {
  counters: 148, usages: 591, objectNames: 475, sourceRegisteredPhotos: registered.length,
  publishedPhotos: expected.length, withheldPhotos: held.length,
  realPhotos: expected.filter(item => item.photo.kind === "photo").length,
  sceneOrReference: expected.filter(item => item.photo.kind === "scene").length,
  originalDiagrams: 100, originalTextExamples: 45,
  visualExamples: expected.length + 145, namesWithoutNewVisual: 475 - expected.length - 145
});
const sourceData = evaluate(path.join(root, "data.js"));
const publicData = evaluate(path.join(output, "data.js"));
assert.deepEqual(publicData, sourceData, "All existing names, readings and lesson data must be preserved");
assert.equal(new Set(publicData.COUNTERS.flatMap(counter => counter.examples)).size, 475);
for (const item of expected) {
  assert.deepEqual(photos[item.name], item.photo, "Credits, license, edits and provenance must remain unchanged: " + item.name);
  assert.equal(sha256(fs.readFileSync(path.join(output, item.photo.path))), item.photo.sha256);
}
const publishedMapText = fs.readFileSync(path.join(output, "example-photos.js"), "utf8");
const sw = fs.readFileSync(path.join(output, "sw.js"), "utf8");
const publicPhotoPaths = JSON.parse(sw.match(/^const PHOTO_SHELL=(\[[^\n]*\]);/m)[1]);
assert.deepEqual(publicPhotoPaths, expected.map(item => item.photo.path+"?v="+item.photo.sha256.slice(0,12)), "JS and cache must publish the identical image set");
assert.equal(sw.match(/^const VERSION="([^"]+)";/m)[1], manifest.version);
for (const item of held) {
  assert.ok(!fs.existsSync(path.join(output, item.photo.path)), "Withheld bytes must be absent: " + item.name);
  assert.ok(!publishedMapText.includes(item.photo.path) && !sw.includes(item.photo.path), "Withheld paths must not be requested: " + item.name);
}
for (const file of ["app.js", "data.js", "questions.js", "pwa.js", "index.html", "illustrations.js", "style.css", "example-diagrams.js", "example-texts.js"]) {
  const normalize=b=>file==="index.html"?b.toString().replace(/example-photos\.js\?v=[a-f0-9]{12}/,"example-photos.js"):b.toString();
  assert.equal(normalize(fs.readFileSync(path.join(output,file))),normalize(read(file)), "Application, storage and original teaching logic must remain byte-identical: " + file);
}
const normalizeWorker = text => text.replace(/example-photos\.js\?v=[a-f0-9]{12}/,"example-photos.js").replace(/^const VERSION="[^"]+";/m, "VERSION").replace(/^const PHOTO_SHELL=\[[^\n]*\];/m, "PHOTO_SHELL");
assert.equal(normalizeWorker(sw), normalizeWorker(read("sw.js").toString("utf8")), "Only worker version and published image inventory may change");
assert.deepEqual(manifest.files.map(file => file.path).sort(), list(output).filter(file => file !== "production-manifest.json"));
for (const file of manifest.files) {
  const bytes = fs.readFileSync(path.join(output, file.path));
  assert.equal(bytes.length, file.bytes); assert.equal(sha256(bytes), file.sha256);
}
for (const forbidden of ["assets/example-photos/catalog.json", "assets/example-photos/selected-sources.json", "docs", "scripts", "tests", "README.md", "package.json", ".git", "node_modules"]) assert.ok(!fs.existsSync(path.join(output, forbidden)), "Development input must not be served: " + forbidden);

// Checking does not mutate the artifact; repeated builds have identical bytes.
const first = snapshot(output);
assert.equal(JSON.parse(run(["--check"])).status, "verified");
assert.deepEqual(snapshot(output), first);
run([]);
assert.deepEqual(snapshot(output), first, "Production build must be deterministic for identical input");

const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "kazoekata-production-test-"));
const tampered = path.join(temporary, "dist");
try {
  fs.cpSync(output, tampered, {recursive: true});
  assert.doesNotThrow(() => verifyProduction({root, output: tampered}));
  const item = held[0]; assert.ok(item, "This release fixture must include a withheld photograph");
  fs.copyFileSync(path.join(root, item.photo.path), path.join(tampered, item.photo.path));
  assert.throws(() => verifyProduction({root, output: tampered}), /allowlist/);
  fs.unlinkSync(path.join(tampered, item.photo.path));
  fs.appendFileSync(path.join(tampered, "app.js"), "\n/* unexpected content */\n");
  assert.throws(() => verifyProduction({root, output: tampered}), /content differs: app\.js/);
  fs.copyFileSync(path.join(output, "app.js"), path.join(tampered, "app.js"));
  const safePath = expected[0].photo.path;
  fs.unlinkSync(path.join(tampered, safePath));
  fs.symlinkSync(path.join(root, safePath), path.join(tampered, safePath));
  assert.throws(() => verifyProduction({root, output: tampered}), /symlink/);
} finally { fs.rmSync(temporary, {recursive: true, force: true}); }

// Future incomplete review states cannot accidentally become eligible.
const sample = expected[0].photo;
assert.deepEqual(photoReviewReasons(sample), []);
assert.ok(photoReviewReasons({...sample, visualReview: "pending"}).includes("visual-review"));
assert.ok(photoReviewReasons({...sample, additionalRightsReview: {status: "unknown"}}).includes("additional-rights-review"));
assert.ok(photoReviewReasons({...sample, verification: "reviewed-source-page"}).includes("source-verification"));
assert.ok(photoReviewReasons({...sample, license: "CC BY-NC 4.0"}).includes("unsupported-license"));
assert.ok(photoReviewReasons({...sample, author: ""}).includes("incomplete-source-metadata"));
for (const unsafe of ["../private.webp", "/tmp/private.webp", "assets/../../private.webp", "https://example.com/photo.webp", "assets/%2e%2e/photo.webp", "assets\\photo.webp", "assets//photo.webp"]) assert.throws(() => relativePath(unsafe));
assert.deepEqual(Object.fromEntries(sourcePaths.map(file => [file, sha256(read(file))])), before, "Production build must never rewrite source data, storage code, tests or full-coverage gates");
console.log("Production artifact checks passed: " + expected.length + " reviewed photos, 100 diagrams, 45 text examples; " + held.length + " photographs withheld; all 475 object names preserved.");
