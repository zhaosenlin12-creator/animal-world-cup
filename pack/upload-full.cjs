/*
 * Upload the two FULL installers as single-connection serial POSTs.
 * Strictly one connection at a time (concurrency previously caused 408s).
 * Success = server state=uploaded AND size matches (never trust client response).
 * Does NOT delete split parts; that is done separately only after both succeed.
 */
const fs = require("fs");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const REPO = "zhaosenlin12-creator/animal-world-cup";
const RID = 453536541;
const CURL = "C:/Windows/System32/curl.exe";
const TOKEN = process.env.GH_TOKEN;
const DIST = "pack/dist";

if (!TOKEN) { console.error("GH_TOKEN missing"); process.exit(2); }

const files = [
  { name: "DongwuZuqiu-Setup-1.0.0.exe" },
  { name: "DongwuZuqiu-1.0.0-portable.exe" },
];

const stamp = () => new Date().toISOString().slice(11, 19);
const log = (...a) => console.log(`[${stamp()}]`, ...a);

function listAssets(retries = 5) {
  for (let i = 0; i < retries; i++) {
    try {
      const out = execFileSync("gh", [
        "api", `repos/${REPO}/releases/${RID}/assets?per_page=100`,
        "--jq", "[.[] | {name, size, state}]",
      ], { encoding: "utf8", timeout: 60000, stdio: ["ignore", "pipe", "pipe"] });
      return JSON.parse(out);
    } catch (e) {
      if (i === retries - 1) return null;
      spawnSync(process.execPath, ["-e", "setTimeout(()=>{},3000)"]);
    }
  }
  return null;
}

function serverHas(name, size) {
  const a = listAssets();
  if (!a) return "unknown";
  const hit = a.find((x) => x.name === name && x.state === "uploaded" && Number(x.size) === size);
  return hit ? true : false;
}

function deleteNamed(name) {
  try {
    const ids = execFileSync("gh", [
      "api", `repos/${REPO}/releases/${RID}/assets?per_page=100`,
      "--jq", `.[] | select(.name == "${name}") | .id`,
    ], { encoding: "utf8", timeout: 60000 }).trim().split("\n").filter(Boolean);
    for (const id of ids) {
      execFileSync("gh", ["api", "-X", "DELETE", `repos/${REPO}/releases/assets/${id}`],
        { encoding: "utf8", timeout: 60000, stdio: ["ignore", "pipe", "pipe"] });
    }
  } catch (e) { /* ignore */ }
}

function upload(f) {
  const hdr = "pack/.full.hdr", body = "pack/.full.body";
  const url = `https://uploads.github.com/repos/${REPO}/releases/${RID}/assets?name=${encodeURIComponent(f.name)}`;
  const r = spawnSync(CURL, [
    "-sS", "--http1.1", "--tcp-nodelay",
    "--connect-timeout", "20", "--max-time", "2400",
    "-H", "Expect:",
    "-o", body, "-D", hdr, "-w", "%{http_code}|%{size_upload}|%{speed_upload}|%{time_total}",
    "-X", "POST", url,
    "-H", "Authorization: Bearer " + TOKEN,
    "-H", "Accept: application/vnd.github+json",
    "-H", "Content-Type: application/octet-stream",
    "--data-binary", "@" + path.join(DIST, f.name),
  ], { encoding: "utf8", timeout: 2460000, maxBuffer: 2 * 1024 * 1024 });
  return (r.stdout || "").trim();
}

async function main() {
  let allOk = true;
  for (const f of files) {
    const size = fs.statSync(path.join(DIST, f.name)).size;
    if (serverHas(f.name, size) === true) {
      log(`SKIP ${f.name} already uploaded`);
      continue;
    }
    let ok = false;
    for (let attempt = 1; attempt <= 2 && !ok; attempt++) {
      deleteNamed(f.name); // clear any stale starter placeholder with same name
      log(`UP   ${f.name} (${(size / 1048576).toFixed(1)}MB) attempt=${attempt}`);
      const code = upload(f);
      log(`     client http=${code || "(timeout)"}`);
      const srv = serverHas(f.name, size);
      if (srv === true) { ok = true; log(`OK   ${f.name} verified on server`); }
      else log(`     server not confirmed yet (${srv})`);
    }
    if (!ok) { allOk = false; log(`FAIL ${f.name}`); }
  }
  log(`=== RESULT ${allOk ? "BOTH_FULL_EXES_UPLOADED" : "INCOMPLETE"} ===`);
  process.exit(allOk ? 0 : 1);
}

main();
