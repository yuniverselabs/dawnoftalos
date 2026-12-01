import { NextResponse } from "next/server";
import { clientIp, eventKey, geoFromHeaders, loginKey, newSession, OBSERVATORY_COOKIE, observatoryReady, readSession, redis, sameOrigin, verifyPassword } from "@/lib/observatory";

export async function POST(request: Request) {
  if (!observatoryReady()) return new Response("Unavailable", { status: 503 });
  if (!sameOrigin(request)) return new Response("Forbidden", { status: 403 });
  const form = await request.formData();
  const response = NextResponse.redirect(new URL("/observatory", request.url), 303);
  response.headers.set("Cache-Control", "no-store");
  const existing = readSession(request.headers.get("cookie")?.match(/(?:^|; )talos_observatory=([^;]+)/)?.[1]);
  if (form.get("action") === "logout") {
    if (!existing || form.get("csrf") !== existing.csrf) return new Response("Forbidden", { status: 403 });
    response.cookies.delete(OBSERVATORY_COOKIE); return response;
  }
  const ip = clientIp(request.headers);
  const key = loginKey(ip);
  try {
    const attempts = Number(await redis(["INCR", key]));
    if (attempts === 1) await redis(["EXPIRE", key, 900]);
    if (attempts > 5) return new Response("Try again later", { status: 429 });
  } catch { return new Response("Authentication temporarily unavailable", { status: 503 }); }
  const password = String(form.get("password") || "");
  if (!verifyPassword(password)) {
    const event = { at: new Date().toISOString(), ip, event: "Failed admin login", ...geoFromHeaders(request.headers) };
    try { await redis(["ZADD", eventKey(), Date.now(), JSON.stringify(event)]); await redis(["ZREMRANGEBYSCORE", eventKey(), 0, Date.now() - 30 * 86400_000]); } catch { /* Rate limit remains authoritative. */ }
    return new Response("Incorrect password", { status: 401 });
  }
  await redis(["DEL", key]);
  response.cookies.set(OBSERVATORY_COOKIE, newSession(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 30 * 60 });
  return response;
}
