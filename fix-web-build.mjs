import fs from "node:fs";
import path from "node:path";

const root = "dist";
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\\.(?:js|css|html)$/.test(entry.name)) files.push(full);
  }
}
walk(root);
let changed = 0;
for (const file of files) {
  const before = fs.readFileSync(file, "utf8");
  // GitHub project pages are served below /Game-one-more-upg/, not from the domain root.
  const after = before.replace(/(["'`(])\\/(assets|audio)\\//g, "$1./$2/");
  if (after !== before) {
    fs.writeFileSync(file, after);
    changed += 1;
  }
}
const bundleText = files.filter(f => /\\.js$/.test(f)).map(f => fs.readFileSync(f, "utf8")).join("\\n");
if (bundleText.includes('"/assets/') || bundleText.includes('`/assets/')) {
  throw new Error("Root-relative asset URL remains in the web bundle.");
}
for (const required of ["assets/sprites/player-idle-0.png", "assets/customers/customer-man.png", "assets/customers/world-customer-0.svg"]) {
  if (!fs.existsSync(path.join(root, required))) throw new Error("Missing built game asset: " + required);
}
console.log(`Rewrote project-page asset URLs in ${changed} built files; required game sprites and portraits are present.`);
