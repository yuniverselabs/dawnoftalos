import { strict as assert } from "node:assert";
import test from "node:test";
import { countryName, geoFromHeaders, locationLabel, parseLocationHash } from "../lib/observatory-geo";

test("Vercel location headers become readable location data", () => {
  const headers = new Headers({
    "x-vercel-ip-country": "ca",
    "x-vercel-ip-country-region": "QC",
    "x-vercel-ip-city": "Montr%C3%A9al",
  });
  const location = geoFromHeaders(headers);
  assert.deepEqual(location, { country: "CA", region: "QC", city: "Montréal" });
  assert.equal(countryName(location.country), "Canada");
  assert.equal(locationLabel(location), "Montréal, QC, Canada");
});

test("missing or malformed location values fail safely", () => {
  assert.deepEqual(geoFromHeaders(new Headers()), { country: "Unknown", region: "Unknown", city: "Unknown" });
  assert.equal(locationLabel({ country: "Unknown", region: "Unknown", city: "Unknown" }), "Unknown");
});

test("blocked-IP locations decode from both Upstash hash response shapes", () => {
  const value = JSON.stringify({ country: "US", region: "IL", city: "Chicago" });
  assert.deepEqual(parseLocationHash(["192.0.2.1", value]), { "192.0.2.1": { country: "US", region: "IL", city: "Chicago" } });
  assert.deepEqual(parseLocationHash({ "192.0.2.1": value, broken: "{" }), { "192.0.2.1": { country: "US", region: "IL", city: "Chicago" } });
});
