import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { blockedKey, blockedLocationKey, clientIp, readSession, redisPipeline, sameOrigin } from "@/lib/observatory";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response("Forbidden", { status: 403 });
  const cookie = request.headers.get("cookie")?.match(/(?:^|; )talos_observatory=([^;]+)/)?.[1];
  const session = readSession(cookie);
  const form = await request.formData();
  if (!session || form.get("csrf") !== session.csrf) return new Response("Forbidden", { status: 403 });
  const ip = String(form.get("ip") || "").trim();
  if (!isIP(ip)) return new Response("Invalid IP", { status: 400 });
  if (ip === clientIp(request.headers)) return new Response("You cannot block the IP currently using the Observatory", { status: 400 });
  const action = form.get("action");
  if (action !== "block" && action !== "unblock") return new Response("Invalid action", { status: 400 });
  const location = {
    country: String(form.get("country") || "Unknown").slice(0, 3),
    region: String(form.get("region") || "Unknown").slice(0, 12),
    city: String(form.get("city") || "Unknown").slice(0, 80),
  };
  try {
    if (action === "block") await redisPipeline([
      ["SADD", blockedKey(), ip],
      ["HSET", blockedLocationKey(), ip, JSON.stringify(location)],
    ]);
    else await redisPipeline([["SREM", blockedKey(), ip], ["HDEL", blockedLocationKey(), ip]]);
  }
  catch { return new Response("Storage unavailable", { status: 503 }); }
  return NextResponse.redirect(new URL("/observatory", request.url), 303);
}
