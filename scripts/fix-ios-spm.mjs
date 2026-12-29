// Run after every `cap sync`.
//
// Capacitor 9's CLI writes ios/App/CapApp-SPM/Package.swift pointing at
// github.com/ionic-team/capacitor-swift-pm, a repo that has no 9.x releases (newest tag: 8.7.x).
// Every Capacitor 9 plugin, however, depends on github.com/ionic-team/capacitor.git, which does.
// This repoints the app package to the same source so SwiftPM can resolve a single Capacitor.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'ios/App/CapApp-SPM/Package.swift');
if (!existsSync(file)) {
  console.log('fix-ios-spm: no iOS project, skipping');
  process.exit(0);
}
const version = JSON.parse(readFileSync(join(root, 'node_modules/@capacitor/ios/package.json'), 'utf8')).version;

let text = readFileSync(file, 'utf8');
const before = text;
text = text
  .replace(/\.package\(url: "https:\/\/github\.com\/ionic-team\/capacitor-swift-pm\.git", exact: "[^"]+"\)/, `.package(url: "https://github.com/ionic-team/capacitor.git", exact: "${version}")`)
  .replaceAll('package: "capacitor-swift-pm"', 'package: "capacitor"');

if (text === before) console.log('fix-ios-spm: already correct');
else {
  writeFileSync(file, text);
  console.log(`fix-ios-spm: CapApp-SPM now depends on ionic-team/capacitor ${version}`);
}
