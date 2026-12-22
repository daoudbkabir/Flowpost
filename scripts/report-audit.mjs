import fs from "node:fs";
const path = process.argv[2] || "npm-audit.json";
const report = JSON.parse(fs.readFileSync(path, "utf8"));
const counts = report.metadata?.vulnerabilities || {};
console.log("NPM AUDIT SUMMARY");
console.log(JSON.stringify(counts, null, 2));
for (const [name, item] of Object.entries(report.vulnerabilities || {})) {
  console.log(`- ${name}: severity=${item.severity}; direct=${item.isDirect}; range=${item.range}; fixAvailable=${JSON.stringify(item.fixAvailable)}`);
  for (const via of item.via || []) if (typeof via === "object") console.log(`  advisory: ${via.title || via.name}; range=${via.range || "n/a"}; url=${via.url || "n/a"}`);
  console.log(`  paths: ${(item.nodes || []).join(", ") || "n/a"}`);
}
