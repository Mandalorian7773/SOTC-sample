// Copies every photo in src/data/media.ts from Wikimedia Commons into public/media
// and writes src/data/media.local.json, which the <Photo> component prefers when present.
// The remote URL, author and licence stay in media.ts, so credits are unchanged.
//
// Usage: node scripts/vendor-media.mjs          (skips files that already exist)
//        node scripts/vendor-media.mjs --clean  (removes local copies; the app falls back to Commons)
import { resolve4 } from "node:dns";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import https from "node:https";
import { join } from "node:path";

const UA = "JourneyPrototype/0.1 (concept demo; local development)";
const ROOT = new URL("..", import.meta.url).pathname.replace(/%20/g, " ");
const OUT_DIR = join(ROOT, "public", "media");
const MAP_FILE = join(ROOT, "src", "data", "media.local.json");
const COMMONS = "https://upload.wikimedia.org/wikipedia/commons/";

if (process.argv.includes("--clean")) {
  rmSync(OUT_DIR, { recursive: true, force: true });
  writeFileSync(MAP_FILE, "{}\n");
  console.log("Removed local photos. The app will load them from Wikimedia Commons again.");
  process.exit(0);
}

const source = readFileSync(join(ROOT, "src", "data", "media.ts"), "utf8");
const media = JSON.parse(source.slice(source.indexOf("export const media = ") + 21, source.indexOf(" as const satisfies")));

// Cover images fill the screen, so they get a larger copy.
const covers = new Set();
const toursDir = join(ROOT, "src", "data", "tours");
for (const file of readdirSync(toursDir)) {
  for (const m of readFileSync(join(toursDir, file), "utf8").matchAll(/cover: m\.(\w+)/g)) covers.add(m[1]);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Some networks hand back an IPv6-only answer they cannot route. Asking DNS for
// an IPv4 address directly keeps the download working there.
function lookupV4(hostname, options, callback) {
  resolve4(hostname, (err, addresses) => {
    if (err || addresses.length === 0) return callback(err ?? new Error(`No IPv4 address for ${hostname}`));
    if (options?.all) callback(null, addresses.map((address) => ({ address, family: 4 })));
    else callback(null, addresses[0], 4);
  });
}

function fetchImage(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { "User-Agent": UA, Accept: "image/jpeg,image/*;q=0.9" }, lookup: lookupV4, timeout: 60000 }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, type: res.headers["content-type"] ?? "", retryAfter: Number(res.headers["retry-after"]) || 0, body: Buffer.concat(chunks) }));
      res.on("error", reject);
    });
    req.on("timeout", () => req.destroy(new Error("timed out")));
    req.on("error", reject);
  });
}

async function download(url) {
  let last = "";
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetchImage(url);
      if (res.status === 200 && res.type.startsWith("image/")) return res.body;
      last = `HTTP ${res.status}`;
      // Rate-limited or refused: back off generously before trying again.
      await sleep(Math.max(res.retryAfter * 1000, 10000 * 2 ** attempt));
    } catch (e) {
      last = e.message;
      await sleep(3000 * (attempt + 1));
    }
  }
  throw new Error(`could not download (${last})`);
}

mkdirSync(OUT_DIR, { recursive: true });
const local = {};
let bytes = 0;
let fetched = 0;
const failed = [];
for (const item of Object.values(media)) {
  const width = covers.has(item.id) ? 1920 : 1280;
  const path = item.src.split("?")[0].slice(COMMONS.length);
  const url = `${COMMONS}thumb/${path}/${width}px-${path.split("/").pop()}`;
  const file = join(OUT_DIR, `${item.id}.jpg`);
  try {
    if (!existsSync(file) || statSync(file).size < 1024) {
      writeFileSync(file, await download(url));
      fetched += 1;
      await sleep(1500);
    }
    bytes += statSync(file).size;
    local[item.id] = { src: `/media/${item.id}.jpg`, width, height: Math.round((item.height * width) / item.width) };
    console.log(`ok   ${item.id} (${width}px, ${(statSync(file).size / 1024).toFixed(0)} KB)`);
  } catch (e) {
    failed.push(item.id);
    console.log(`FAIL ${item.id}: ${e.message}`);
  }
  writeFileSync(MAP_FILE, `${JSON.stringify(local, null, 2)}\n`);
}
console.log(`\n${Object.keys(local).length}/${Object.keys(media).length} photos local, ${fetched} downloaded this run, ${(bytes / 1024 / 1024).toFixed(1)} MB in public/media`);
if (failed.length) {
  console.log(`Failed: ${failed.join(", ")}. Re-run to retry; those photos keep loading from Commons meanwhile.`);
  process.exitCode = 1;
}
