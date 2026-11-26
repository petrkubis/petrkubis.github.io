#!/usr/bin/env node
// Check that a .jsx file is valid ES3 (ExtendScript) and flag common pitfalls.
// Usage: node check_es3.js <file.jsx> [more files]
// Installs acorn into this scripts folder on first run.
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const here = __dirname;
let acorn;
try {
  acorn = require(path.join(here, "node_modules", "acorn"));
} catch (e) {
  console.log("Installing acorn (first run)...");
  execSync("npm install --silent --no-save --prefix " + JSON.stringify(here) + " acorn", { stdio: "inherit" });
  acorn = require(path.join(here, "node_modules", "acorn"));
}

const PITFALLS = [
  [/\.forEach\s*\(/, "Array.forEach does not exist in ExtendScript – use a for loop"],
  [/\.map\s*\(/, "Array.map does not exist in ExtendScript – use a for loop"],
  [/\.filter\s*\(/, "Array.filter does not exist in ExtendScript – use a for loop"],
  [/\.indexOf\s*\(/, "Array.indexOf does not exist (String.indexOf is fine) – check this call"],
  [/\.trim\s*\(/, "String.trim does not exist in ExtendScript – use replace(/^\\s+|\\s+$/g, '')"],
  [/JSON\./, "JSON is not reliable in ExtendScript"],
  [/Object\.keys/, "Object.keys does not exist in ExtendScript"],
  [/\.includes\s*\(/, "includes() does not exist in ExtendScript"],
  [/property\(\s*"(Position|Scale|Opacity|Rotation|Anchor Point|Transform|Effects|Text)"\s*\)/, "Display name used – use matchName (e.g. ADBE Position) so it works in any AE language"],
  [/,\s*[\]}]/, "Trailing comma in array/object literal – breaks in ES3"],
];

let failed = false;
for (const file of process.argv.slice(2)) {
  const src = fs.readFileSync(file, "utf8");
  try {
    acorn.parse(src, { ecmaVersion: 3, allowReserved: true, allowReturnOutsideFunction: true, locations: true });
  } catch (e) {
    failed = true;
    console.log(`${file}: SYNTAX ERROR (ES3) at line ${e.loc ? e.loc.line : "?"}: ${e.message}`);
    continue;
  }
  const lines = src.split("\n");
  let warnings = 0;
  lines.forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, "");
    for (const [re, msg] of PITFALLS) {
      if (re.test(code)) {
        warnings++;
        console.log(`${file}:${i + 1}: WARNING: ${msg}\n    ${line.trim()}`);
      }
    }
  });
  console.log(`${file}: ES3 syntax OK${warnings ? `, ${warnings} warning(s)` : ""}`);
}
process.exit(failed ? 1 : 0);
