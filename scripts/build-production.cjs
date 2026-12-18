/* Publish only reviewed media. The complete source catalog and full-coverage gates
   remain development inputs; neither is rewritten or included in the artifact.
   Usage: node scripts/build-production.cjs [--check]
*/
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");

const {versioned,stampHtml}=require("./asset-url.cjs");
const ROOT = path.resolve(__dirname, "..");
const RELEASE_PREFIX = "3.0.0-rc10-prod1";
const SHELL = ["index.html", "style.css", "data.js", "illustrations.js", "questions.js", "example-photos.js", "example-diagrams.js", "example-texts.js", "app.js", "pwa.js", "manifest.webmanifest", "favicon.svg", "icons/icon-192.png", "icons/icon-512.png"];
const COPYING = SHELL.filter(file => file !== "example-photos.js");
const sha256 = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const plain = value => JSON.parse(JSON.stringify(value));
const json = value => JSON.stringify(value, null, 2) + "\n";

function relativePath(file) {
  assert.equal(typeof file, "string", "Asset path must be a string");
  assert.ok(/^[A-Za-z0-9_-]+(?:[./][A-Za-z0-9_-]+)*$/.test(file), "Unsafe asset path: " + file);
  assert.ok(!path.isAbsolute(file) && !file.split("/").some(part => part === "." || part === ".."), "Asset path escapes artifact: " + file);
  assert.equal(path.posix.normalize(file), file, "Noncanonical asset path: " + file);
  return file;
}

function sourceBytes(root, file) {
  relativePath(file);
  const absolute = path.join(root, file);
  let current = root;
  for (const part of file.split("/")) {
    current = path.join(current, part);
    assert.ok(!fs.lstatSync(current).isSymbolicLink(), "Source symlink is not publishable: " + file);
  }
  assert.ok(fs.statSync(absolute).isFile(), "Expected source file: " + file);
  assert.ok(fs.realpathSync(absolute).startsWith(fs.realpathSync(root) + path.sep), "Source escapes project: " + file);
  return fs.readFileSync(absolute);
}

function evaluate(root, files) {
  const context = vm.createContext({window: {}});
  for (const file of files) vm.runInContext(sourceBytes(root, file).toString("utf8"), context, {filename: file, timeout: 2000});
  return context.window;
}

function literalArray(source, name) {
  const expression = new RegExp("^const " + name + "=(\\[[^\\n]*\\]);", "m");
  const match = source.match(expression);
  assert.ok(match, "Missing Service Worker array: " + name);
  const value = JSON.parse(match[1]);
  assert.ok(Array.isArray(value) && value.every(item => typeof item === "string"), "Invalid Service Worker array: " + name);
  return value;
}

function httpsUrl(value) {
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; }
  catch { return false; }
}

function photoReviewReasons(photo) {
  if (!photo || typeof photo !== "object") return ["missing-photo-metadata"];
  const reasons = [];
  if (photo.visualReview !== "passed") reasons.push("visual-review");
  if (photo.additionalRightsReview && photo.additionalRightsReview.status !== "passed") reasons.push("additional-rights-review");
  if (photo.verification !== "commons-api-and-reviewed-source") reasons.push("source-verification");
  if (!/^(PD|CC0|CC BY(?:-SA)? (?:1\.0|2\.0|2\.5|3\.0|4\.0))$/.test(photo.license || "")) reasons.push("unsupported-license");
  const requiredText = ["author", "sourceFile", "changes", "visualReviewNotes"];
  if (requiredText.some(key => typeof photo[key] !== "string" || !photo[key].trim()) ||
      !httpsUrl(photo.source) || !httpsUrl(photo.originalUrl) ||
      !/^[a-f0-9]{64}$/.test(photo.sha256 || "") || !/^[a-f0-9]{64}$/.test(photo.originalSha256 || "") ||
      ![photo.width, photo.height, photo.masterWidth, photo.masterHeight].every(value => Number.isInteger(value) && value > 0) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(photo.visualReviewedAt || "") ||
      !["photo", "scene"].includes(photo.kind)) reasons.push("incomplete-source-metadata");
  if (photo.license !== "PD") {
    const expected = photo.license === "CC0" ? "https://creativecommons.org/publicdomain/zero/1.0/" :
      /^CC BY(?:-SA)? /.test(photo.license || "") ? "https://creativecommons.org/licenses/" + (photo.license.startsWith("CC BY-SA") ? "by-sa" : "by") + "/" + photo.license.split(" ").at(-1) + "/" : null;
    if (!expected || photo.licenseUrl !== expected) reasons.push("license-link");
  }
  return reasons;
}

function readSourceState(root) {
  const readJson = file => JSON.parse(sourceBytes(root, file).toString("utf8"));
  const window = evaluate(root, ["data.js", "illustrations.js", "example-photos.js", "example-diagrams.js", "example-texts.js"]);
  const catalog = readJson("assets/example-photos/catalog.json");
  const plan = readJson("docs/example-visual-plan-v2.7.json").items;
  const objects = [...new Set(window.COUNTERS.flatMap(counter => counter.examples))];
  assert.deepEqual(catalog.items.map(item => item.name), plain(objects), "Catalog must retain every object in source order");
  assert.equal(new Set(catalog.items.map(item => item.id)).size, catalog.items.length, "Duplicate catalog ID");
  const registered = catalog.items.filter(item => item.status === "registered");
  assert.deepEqual(plain(window.EXAMPLE_PHOTOS), Object.fromEntries(registered.map(item => [item.name, item.photo])), "Source map and complete catalog differ");
  const published = registered.filter(item => photoReviewReasons(item.photo).length === 0);
  const withheld = registered.filter(item => photoReviewReasons(item.photo).length > 0);
  const generated = readJson("assets/illustrations/registry.json").assets.filter(item => item.status === "approved");
  const generatedPaths = generated.map(item => {
    assert.equal(item.generated.contentReview, "passed", "Generated art content review: " + item.assetId);
    assert.equal(item.generated.rightsReview, "passed", "Generated art rights review: " + item.assetId);
    assert.equal(item.generated.origin, "GPT Images", "Generated art origin: " + item.assetId);
    assert.equal(item.generated.webPath, "assets/illustrations/" + item.assetId + ".webp");
    return relativePath(item.generated.webPath);
  });
  const illustrationSource = sourceBytes(root, "illustrations.js").toString("utf8");
  const generatedMap = JSON.parse(illustrationSource.match(/const GENERATED_ART=(\{[^\n]*\});/)?.[1] || "null");
  assert.deepEqual(generatedMap, Object.fromEntries(generated.map(item => [item.assetId, versioned(item.generated.webPath, sourceBytes(root,item.generated.webPath))])), "Generated art map must match approved ledger");
  const diagrams = Object.keys(window.EXAMPLE_DIAGRAMS), texts = Object.keys(window.EXAMPLE_TEXTS);
  const byPlan = new Map(plan.map(item => [item.name, item]));
  for (const [names, implementation] of [[diagrams, "example-diagrams.js"], [texts, "example-texts.js"]]) {
    for (const name of names) {
      assert.ok(objects.includes(name), "Unknown original teaching example: " + name);
      assert.equal(byPlan.get(name)?.status, "browser-qa-passed", "Original example needs recorded browser QA: " + name);
      assert.equal(byPlan.get(name)?.implementation, implementation, "Original example implementation: " + name);
    }
  }
  assert.equal(new Set([...registered.map(item => item.name), ...diagrams, ...texts]).size, registered.length + diagrams.length + texts.length, "Media types must not overlap");
  return {catalog, counters: plain(window.COUNTERS), objects: plain(objects), registered, published, withheld, generatedPaths, diagrams, texts};
}

function checkArtifactReferences(files) {
  const requireFile = reference => {
    assert.equal(typeof reference, "string");
    const url = new URL(reference, "https://production.invalid/kazoekata/");
    assert.equal(url.origin, "https://production.invalid", "Runtime asset must be local: " + reference);
    assert.ok(url.pathname.startsWith("/kazoekata/"), "Runtime asset escapes application: " + reference);
    assert.ok(!url.hash, "Runtime asset cannot depend on a query or fragment: " + reference);
    const relative = relativePath(url.pathname.slice("/kazoekata/".length));
    assert.ok(files.has(relative), "Missing runtime asset: " + relative);
    assert.equal(relative+url.search,versioned(relative,files.get(relative)),"Stale content URL: "+relative);
  };
  const html = files.get("index.html").toString("utf8");
  for (const match of html.matchAll(/<(?:script|img|link)\b[^>]*?\b(?:src|href)=["']([^"']+)["'][^>]*>/g)) requireFile(match[1]);
  for (const match of files.get("style.css").toString("utf8").matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g)) {
    if (!match[1].startsWith("data:")) requireFile(match[1]);
  }
  const manifest = JSON.parse(files.get("manifest.webmanifest").toString("utf8"));
  for (const icon of manifest.icons || []) requireFile(icon.src);
  for (const key of ["start_url", "scope"]) if (manifest[key]) {
    const url = new URL(manifest[key], "https://production.invalid/kazoekata/");
    assert.equal(url.origin, "https://production.invalid");
    assert.equal(url.pathname, "/kazoekata/", "PWA location changed: " + key);
  }
  const sw = files.get("sw.js").toString("utf8");
  for (const list of ["SHELL", "GENERATED_SHELL", "PHOTO_SHELL"]) for (const asset of literalArray(sw, list)) requireFile(asset);
  assert.ok(/register\(\s*["']\.\/sw\.js["']/.test(files.get("pwa.js").toString("utf8")), "Unexpected PWA worker registration");
  for (const [file, bytes] of files) if (file.endsWith(".js")) new vm.Script(bytes.toString("utf8"), {filename: file});
}

function createPlan(root = ROOT) {
  root = path.resolve(root);
  const state = readSourceState(root);
  const files = new Map(COPYING.map(file => [file, sourceBytes(root, file)]));
  const photoMap = Object.fromEntries(state.published.map(item => [item.name, item.photo]));
  files.set("example-photos.js", Buffer.from("/* Production subset: reviewed local media; full source catalog is retained separately. */\nwindow.EXAMPLE_PHOTOS=" + JSON.stringify(photoMap) + ";\n"));
  for (const item of state.published) {
    const file = relativePath(item.photo.path);
    assert.equal(file, "assets/example-photos/" + item.id + ".webp", "Unexpected photo path: " + item.name);
    assert.ok(!files.has(file), "Duplicate output path: " + file);
    const bytes = sourceBytes(root, file);
    assert.equal(sha256(bytes), item.photo.sha256, "Photo hash differs from reviewed catalog: " + item.name);
    files.set(file, bytes);
  }
  for (const file of state.generatedPaths) files.set(file, sourceBytes(root, file));
  const devUrl=file=>versioned(file,sourceBytes(root,file));
  const prodUrl=file=>versioned(file,files.get(file));
  files.set("index.html",Buffer.from(stampHtml(files.get("index.html").toString(),prodUrl)));
  const sourceSw = sourceBytes(root, "sw.js").toString("utf8");
  assert.deepEqual(literalArray(sourceSw, "SHELL"), SHELL.map(devUrl), "Review changed application shell before publishing");
  assert.deepEqual(literalArray(sourceSw, "GENERATED_SHELL"), state.generatedPaths.map(devUrl), "Source generated cache differs from ledger");
  assert.deepEqual(literalArray(sourceSw, "PHOTO_SHELL"), state.registered.map(item => devUrl(item.photo.path)), "Source photo cache differs from complete ledger");
  const sourceVersion = sourceSw.match(/^const VERSION="([^"]+)";/m)?.[1];
  assert.ok(sourceVersion, "Missing source cache version");
  const nextSw = sourceSw.replace(devUrl("example-photos.js"),prodUrl("example-photos.js")).replace(/^const PHOTO_SHELL=\[[^\n]*\];/m, "const PHOTO_SHELL=" + JSON.stringify(state.published.map(item => prodUrl(item.photo.path))) + ";");
  files.set("sw.js", Buffer.from(nextSw));
  const contentHash = crypto.createHash("sha256");
  contentHash.update(RELEASE_PREFIX + "\n");
  contentHash.update(sourceBytes(root, "scripts/build-production.cjs"));
  for (const file of [...files.keys()].sort()) contentHash.update(file + "\0" + sha256(files.get(file)) + "\n");
  const contentSha256 = contentHash.digest("hex");
  const version = RELEASE_PREFIX + "-" + contentSha256.slice(0, 12);
  files.set("sw.js", Buffer.from(nextSw.replace(/^const VERSION="[^"]+";/m, "const VERSION=" + JSON.stringify(version) + ";")));
  checkArtifactReferences(files);
  const manifest = {
    schemaVersion: 1,
    releaseKind: "reviewed-media-subset",
    version, sourceVersion, sourceSha: contentSha256,
    counts: {
      counters: state.counters.length,
      usages: state.counters.reduce((sum, item) => sum + item.examples.length, 0),
      objectNames: state.objects.length,
      sourceRegisteredPhotos: state.registered.length,
      publishedPhotos: state.published.length,
      withheldPhotos: state.withheld.length,
      realPhotos: state.published.filter(item => item.photo.kind === "photo").length,
      sceneOrReference: state.published.filter(item => item.photo.kind === "scene").length,
      originalDiagrams: state.diagrams.length,
      originalTextExamples: state.texts.length,
      visualExamples: state.published.length + state.diagrams.length + state.texts.length,
      namesWithoutNewVisual: state.objects.length - state.published.length - state.diagrams.length - state.texts.length
    },
    withheldPhotos: state.withheld.map(item => ({name: item.name, path: item.photo.path, reasons: photoReviewReasons(item.photo)})),
    files: [...files.keys()].sort().map(file => ({path: file, bytes: files.get(file).length, sha256: sha256(files.get(file))})),
    note: "This artifact includes only the existing reviewed-media subset. The full catalog, pending reviews and full-coverage release gate remain unchanged in the source repository."
  };
  files.set("production-manifest.json", Buffer.from(json(manifest)));
  return {root, files, manifest, state};
}

function outputFiles(output) {
  const all = [];
  assert.ok(fs.existsSync(output) && !fs.lstatSync(output).isSymbolicLink() && fs.statSync(output).isDirectory(), "Missing or unsafe production directory");
  function walk(directory, prefix = "") {
    for (const name of fs.readdirSync(directory).sort()) {
      const relative = prefix + name, absolute = path.join(directory, name), stat = fs.lstatSync(absolute);
      assert.ok(!stat.isSymbolicLink(), "Production artifact must not contain symlinks: " + relative);
      if (stat.isDirectory()) walk(absolute, relative + "/");
      else { assert.ok(stat.isFile(), "Unsupported artifact entry: " + relative); all.push(relativePath(relative)); }
    }
  }
  walk(output);
  return all.sort();
}

function verifyProduction({root = ROOT, output = path.join(root, "dist"), plan = createPlan(root)} = {}) {
  assert.deepEqual(outputFiles(output), [...plan.files.keys()].sort(), "Production file allowlist differs; an asset is missing or unpublished material is present");
  for (const [file, bytes] of plan.files) assert.ok(fs.readFileSync(path.join(output, file)).equals(bytes), "Production file content differs: " + file);
  for (const item of plan.state.withheld) assert.ok(!fs.existsSync(path.join(output, relativePath(item.photo.path))), "Withheld photograph leaked into production: " + item.name);
  return plan.manifest;
}

function buildProduction({root = ROOT, output = path.join(root, "dist")} = {}) {
  root = path.resolve(root); output = path.resolve(output);
  assert.equal(path.basename(output), "dist", "Production output must be a dedicated dist directory");
  assert.ok(root !== output && !root.startsWith(output + path.sep), "Cannot overwrite the source tree");
  assert.ok(!fs.existsSync(output) || !fs.lstatSync(output).isSymbolicLink(), "Refusing to replace an output symlink");
  const plan = createPlan(root); // Validate every input before replacing an earlier artifact.
  fs.rmSync(output, {recursive: true, force: true});
  fs.mkdirSync(output, {recursive: true});
  for (const [file, bytes] of plan.files) {
    const destination = path.join(output, relativePath(file));
    fs.mkdirSync(path.dirname(destination), {recursive: true});
    fs.writeFileSync(destination, bytes);
  }
  return verifyProduction({root, output, plan});
}

if (require.main === module) {
  try {
    const args = process.argv.slice(2);
    assert.ok(args.length === 0 || (args.length === 1 && args[0] === "--check"), "Usage: node scripts/build-production.cjs [--check]");
    const manifest = args.includes("--check") ? verifyProduction() : buildProduction();
    console.log(JSON.stringify({status: args.includes("--check") ? "verified" : "built", version: manifest.version, sourceSha: manifest.sourceSha, counts: manifest.counts}, null, 2));
  } catch (error) { console.error("Production artifact rejected: " + error.message); process.exitCode = 1; }
}

module.exports = {createPlan, buildProduction, verifyProduction, photoReviewReasons, relativePath, sha256};
