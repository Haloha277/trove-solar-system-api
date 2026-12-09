const base = process.env.API_BASE_URL || "https://trove-solar-system-api.vercel.app";

async function request(path, expectedStatus = 200) {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(20000) });
  const text = await response.text();
  let body;
  try { body = text ? JSON.parse(text) : {}; }
  catch { throw new Error(path + " returned non-JSON: " + text.slice(0, 300)); }
  if (response.status !== expectedStatus) {
    throw new Error(path + " expected HTTP " + expectedStatus + ", got " + response.status + ": " + JSON.stringify(body).slice(0, 400));
  }
  if (expectedStatus === 200 && body.ok !== true) {
    throw new Error(path + " did not return ok:true: " + JSON.stringify(body).slice(0, 400));
  }
  console.log("PASS", response.status, path);
  return body;
}

let healthy = false;
for (let attempt = 1; attempt <= 24; attempt++) {
  try {
    await request("/api/health");
    healthy = true;
    break;
  } catch (error) {
    if (attempt === 24) throw error;
    console.log("Waiting for production deployment, attempt " + attempt + "/24");
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
}
if (!healthy) throw new Error("Production deployment did not become healthy.");

const bodies = await request("/api/bodies");
if (bodies.count !== 8) throw new Error("Expected eight planets.");
await request("/api/bodies/detail?slug=mars");
const positions = await request("/api/positions?date=2026-12-10");
if (!Array.isArray(positions.positions) || positions.positions.length !== 8) throw new Error("Planetary positions payload is incomplete.");
await request("/api/positions?date=2200-01-01", 400);
await request("/api/ephemeris?target=499&start=2026-12-10&stop=2026-12-11");
await request("/api/small-bodies/search?q=Apophis");
await request("/api/small-bodies/detail?designation=99942");
await request("/api/small-bodies/query?neo=1&limit=3");
const preflight = await fetch(base + "/api/health", { method:"OPTIONS" });
if (preflight.status !== 204 || preflight.headers.get("access-control-allow-origin") !== "*") {
  throw new Error("CORS preflight failed.");
}
console.log("PASS 204 CORS preflight");
console.log("Production smoke tests passed.");
