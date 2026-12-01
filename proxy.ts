import { type NextFetchEvent, NextRequest, NextResponse } from "next/server";
import { blockedKey, clientIp, observatoryReady, redis, redisPipeline, totalKey, visitFromRequest, visitKey } from "@/lib/observatory";

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  if (!observatoryReady() || process.env.VERCEL_ENV !== "production") return NextResponse.next();
  const { pathname } = request.nextUrl;
  const ip = clientIp(request.headers);
  try {
    if (ip !== "unknown" && await redis(["SISMEMBER", blockedKey(), ip]) === 1) return new NextResponse("Forbidden", { status: 403 });
    if (pathname.startsWith("/observatory") || pathname.startsWith("/api/") || pathname.startsWith("/_next/") || pathname.startsWith("/assets/") || /\.[a-z0-9]+$/i.test(pathname) || request.method !== "GET") return NextResponse.next();
    const visit = visitFromRequest(request.headers, pathname);
    event.waitUntil(redisPipeline([["ZADD", visitKey(), Date.now(), JSON.stringify(visit)], ["ZREMRANGEBYSCORE", visitKey(), 0, Date.now() - 30 * 86400_000], ["INCR", totalKey()]]).catch(() => undefined));
  } catch { /* Never take the publication offline if analytics storage fails. */ }
  return NextResponse.next();
}

export const config = { matcher: "/:path*" };
