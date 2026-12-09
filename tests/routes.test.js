import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/[...route].js";

function mockResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: "",
    setHeader(name,value) { this.headers[name.toLowerCase()] = value; },
    end(value="") { this.body = value; },
    json() { return JSON.parse(this.body); }
  };
}
async function call(url,method="GET") {
  const req = {url,method};
  const res = mockResponse();
  await handler(req,res);
  return res;
}

test("CORS preflight is accepted", async () => {
  const res = await call("/api/health","OPTIONS");
  assert.equal(res.statusCode,204);
  assert.equal(res.headers["access-control-allow-origin"],"*");
});
test("health endpoint returns healthy service metadata", async () => {
  const res = await call("/api/health");
  assert.equal(res.statusCode,200);
  assert.equal(res.json().ok,true);
  assert.equal(res.json().status,"healthy");
});
test("bodies endpoint returns eight planets", async () => {
  const res = await call("/api/bodies");
  assert.equal(res.statusCode,200);
  assert.equal(res.json().count,8);
  assert.equal(res.json().bodies[2].slug,"earth");
});
test("planet detail resolves known slug", async () => {
  const res = await call("/api/bodies/detail?slug=mars");
  assert.equal(res.statusCode,200);
  assert.equal(res.json().body.horizonsId,"499");
});
test("planet detail returns 404 for unknown slug", async () => {
  const res = await call("/api/bodies/detail?slug=planet-x");
  assert.equal(res.statusCode,404);
});
test("positions endpoint returns finite heliocentric coordinates", async () => {
  const res = await call("/api/positions?date=2026-12-10");
  assert.equal(res.statusCode,200);
  const positions = res.json().positions;
  assert.equal(positions.length,8);
  for (const p of positions) {
    assert.ok(Number.isFinite(p.xAu));
    assert.ok(Number.isFinite(p.yAu));
    assert.ok(Number.isFinite(p.zAu));
    assert.ok(p.distanceAu > 0);
  }
});
test("positions endpoint rejects dates outside model validity", async () => {
  const res = await call("/api/positions?date=2200-01-01");
  assert.equal(res.statusCode,400);
});
test("ephemeris endpoint validates required target", async () => {
  const res = await call("/api/ephemeris?start=2026-12-10&stop=2026-12-12");
  assert.equal(res.statusCode,400);
});
test("small-body search validates query length", async () => {
  const res = await call("/api/small-bodies/search?q=x");
  assert.equal(res.statusCode,400);
});
test("small-body query validates limit", async () => {
  const res = await call("/api/small-bodies/query?limit=1000");
  assert.equal(res.statusCode,400);
});
test("unknown route returns JSON 404", async () => {
  const res = await call("/api/not-a-route");
  assert.equal(res.statusCode,404);
  assert.equal(res.json().error.code,"NOT_FOUND");
});
test("non-GET methods are rejected", async () => {
  const res = await call("/api/health","POST");
  assert.equal(res.statusCode,405);
});
