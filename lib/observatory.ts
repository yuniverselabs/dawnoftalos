import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { geoFromHeaders, type GeoLocation } from "./observatory-geo";

export { countryName, geoFromHeaders, locationLabel, parseLocationHash, type GeoLocation } from "./observatory-geo";

export const OBSERVATORY_PATH = "/observatory";
export const OBSERVATORY_COOKIE = "talos_observatory";
const keyPrefix = "talos:observatory:";

function redisRestUrl() { return process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || ""; }
function redisRestToken() { return process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || ""; }

export type Visit = GeoLocation & { at: string; ip: string; path: string; device: string; kind: "page" | "suspicious" };
export type SecurityEvent = GeoLocation & { at: string; ip: string; event: string };

export function observatoryReady() {
  return Boolean(redisRestUrl().startsWith("https://") && redisRestToken() && process.env.OBSERVATORY_PASSWORD_HASH?.startsWith("scrypt$") && (process.env.OBSERVATORY_SESSION_SECRET?.length || 0) >= 32);
}

export async function redis(command: (string | number)[]) {
  if (!observatoryReady()) throw new Error("Observatory is not configured");
  const response = await fetch(redisRestUrl(), {
    method: "POST", headers: { Authorization: `Bearer ${redisRestToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(command), cache: "no-store",
  });
  if (!response.ok) throw new Error(`Observatory storage returned ${response.status}`);
  const data = await response.json() as { result?: unknown; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

export async function redisPipeline(commands: (string | number)[][]) {
  if (!observatoryReady()) throw new Error("Observatory is not configured");
  const response = await fetch(`${redisRestUrl().replace(/\/$/, "")}/pipeline`, {
    method: "POST", headers: { Authorization: `Bearer ${redisRestToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands), cache: "no-store",
  });
  if (!response.ok) throw new Error(`Observatory storage returned ${response.status}`);
  const data = await response.json() as { error?: string }[];
  if (data.some((item) => item.error)) throw new Error("Observatory storage command failed");
}

export function visitKey() { return `${keyPrefix}visits`; }
export function totalKey() { return `${keyPrefix}total`; }
export function blockedKey() { return `${keyPrefix}blocked`; }
export function blockedLocationKey() { return `${keyPrefix}blocked-locations`; }
export function loginKey(ip: string) { return `${keyPrefix}login:${ip}`; }
export function eventKey() { return `${keyPrefix}events`; }

export function clientIp(headers: Headers) {
  if (process.env.VERCEL !== "1") return "unknown";
  const value = (headers.get("x-vercel-forwarded-for") || headers.get("x-forwarded-for") || "").split(",")[0].trim();
  return isIP(value) ? value : "unknown";
}

export function visitFromRequest(headers: Headers, path: string): Visit {
  const ua = headers.get("user-agent") || "";
  const clean = path.slice(0, 300).split("?")[0];
  return {
    at: new Date().toISOString(), ip: clientIp(headers), path: clean,
    ...geoFromHeaders(headers),
    device: /bot|crawler|spider/i.test(ua) ? "Bot" : /mobile|iphone|android/i.test(ua) ? "Mobile" : /tablet|ipad/i.test(ua) ? "Tablet" : "Desktop",
    kind: /(?:^|\/)(?:\.env|\.git|wp-admin|wp-login|xmlrpc|phpmyadmin|adminer)(?:\/|$|\.)/i.test(clean) ? "suspicious" : "page",
  };
}

export function verifyPassword(password: string) {
  const [, salt, expected] = (process.env.OBSERVATORY_PASSWORD_HASH || "").split("$");
  if (!salt || !expected || password.length > 256) return false;
  const actual = scryptSync(password, salt, 64);
  const stored = Buffer.from(expected, "hex");
  return actual.length === stored.length && timingSafeEqual(actual, stored);
}

function sign(payload: string) { return createHmac("sha256", process.env.OBSERVATORY_SESSION_SECRET || "").update(payload).digest("hex"); }
export function newSession() {
  const value = Buffer.from(JSON.stringify({ issued: Date.now(), csrf: randomBytes(24).toString("hex") })).toString("base64url");
  return `${value}.${sign(value)}`;
}
export function readSession(cookie?: string) {
  if (!observatoryReady() || !cookie) return null;
  const [value, signature] = cookie.split(".");
  if (!value || !signature || signature.length !== 64 || !timingSafeEqual(Buffer.from(signature), Buffer.from(sign(value)))) return null;
  try {
    const data = JSON.parse(Buffer.from(value, "base64url").toString()) as { issued: number; csrf: string };
    if (!Number.isFinite(data.issued) || Date.now() - data.issued > 30 * 60 * 1000 || data.issued > Date.now() || !/^[a-f0-9]{48}$/.test(data.csrf)) return null;
    return data;
  } catch { return null; }
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return origin === new URL(request.url).origin;
}
export async function recentVisits(): Promise<Visit[]> {
  await redis(["ZREMRANGEBYSCORE", visitKey(), 0, Date.now() - 30 * 86400_000]);
  const raw = await redis(["ZREVRANGE", visitKey(), 0, 1999]);
  const cutoff = Date.now() - 30 * 86400_000;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry) => { try { const row = JSON.parse(String(entry)) as Visit; return Date.parse(row.at) >= cutoff ? [row] : []; } catch { return []; } });
}

export async function securityEvents(): Promise<SecurityEvent[]> {
  await redis(["ZREMRANGEBYSCORE", eventKey(), 0, Date.now() - 30 * 86400_000]);
  const raw = await redis(["ZREVRANGE", eventKey(), 0, 199]);
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry) => { try { return [JSON.parse(String(entry))]; } catch { return []; } });
}
