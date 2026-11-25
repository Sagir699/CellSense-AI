import fs from "node:fs/promises";
const base = new URL("../", import.meta.url);
const phones = JSON.parse(
  await fs.readFile(new URL("backend/catalog.original.json", base), "utf8"),
);
const results = [];
let cursor = 0;
async function worker() {
  while (cursor < phones.length) {
    const p = phones[cursor++];
    let result = { id: p.id, url: p.image_url, status: "missing" };
    try {
      if (p.image_url) {
        const r = await fetch(p.image_url, {
          signal: AbortSignal.timeout(7000),
        });
        const type = r.headers.get("content-type") || "";
        result.status =
          r.ok && type.startsWith("image/") ? "reachable" : "unavailable";
        result.http = r.status;
        result.contentType = type;
        await r.body?.cancel();
      }
    } catch (e) {
      result.status = "unavailable";
      result.reason = e.name;
    }
    results.push(result);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
results.sort((a, b) => a.id - b.id);
await fs.writeFile(
  new URL("research/image-audit.json", base),
  JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2),
);
console.log(
  "Images checked:",
  results.length,
  "reachable:",
  results.filter((r) => r.status === "reachable").length,
);
