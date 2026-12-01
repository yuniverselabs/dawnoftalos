# Private Observatory on Vercel

`/observatory` is an unlisted, noindex Next.js operations page. It is disabled until persistent storage and authentication secrets are configured. It mirrors Vairify's useful operations views without PHP: all-time page-request count, today's visits, recent visitor IPs, estimated city, state/region and country, location and device summaries, popular paths, suspicious path requests, failed admin logins, and an IP block list. Flagged-activity, visitor, blocked-IP, and security-event tables have independent 20-row pagination. Blocking is checked by Next.js Proxy before content or API routes are served. The path name is not an access control; signed 30-minute sessions and a password are.

## Enable it

1. Create an Upstash Redis database through Vercel Marketplace or Upstash. Copy its REST URL and token into Production environment variables `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Do not use the read-only token. This is persistent storage; Vercel function files are temporary.
2. Run `node scripts/createObservatoryPassword.mjs` locally. Store the generated `OBSERVATORY_PASSWORD_HASH` and `OBSERVATORY_SESSION_SECRET` as Production environment variables. Use a unique password in your password manager. Never put these values in Git or a `NEXT_PUBLIC_` variable. Redeploy after setting them.
3. Visit `/observatory` on the production domain. Check that an incorrect password fails, a valid password works, a page request appears with country and state/region when Vercel supplies them, and a test IP can be blocked and unblocked.
4. Add a Vercel Firewall rate-limit rule for `/api/observatory/auth` as a second layer. The route already limits each IP to five password attempts in 15 minutes through Redis.

The console is disabled on Preview deployments and local development because tracking and blocking run only when `VERCEL_ENV=production`. The login page can render when variables are present in local development for inspection. Do not place Observatory secrets in Preview if that environment is shared.

Requests are recorded from Vercel's trusted forwarded IP, city, country, and region headers. Country codes are displayed as names; city and region remain the approximate labels Vercel supplies. The app never records query strings or form contents. Dashboard views show the newest 2,000 requests from the past 30 days; older records are purged on the next request or dashboard read. The all-time request count and manually blocked IPs persist. When an IP is blocked from a visitor row, its last known city/region/country is saved beside the block until it is removed. A manual block can show `Unknown` because Vercel only geolocates the IP making a request. IP geolocation is approximate and can be unavailable, especially behind VPNs. Block only after reviewing activity; a shared IP can belong to legitimate visitors. The console prevents the current administrator IP from blocking itself.

This implementation blocks at the application proxy. Vercel's platform Firewall can block a request before it reaches the app and is preferable for sustained attacks. The custom list is intentionally independent of Vercel WAF settings; it does not modify account-level firewall rules. A failed Redis read lets public traffic through, so the site remains available if the store is down. Observatory authentication and block changes fail closed while storage is unavailable.

There is no retroactive history. The statistics begin when storage is configured and production traffic reaches the updated deployment. Review the [Privacy Policy](/privacy) before enabling.

References: [Vercel request headers](https://vercel.com/docs/headers/request-headers), [Vercel Proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy), [Upstash REST API](https://upstash.com/docs/redis/features/restapi), [Vercel Firewall](https://vercel.com/docs/vercel-firewall/vercel-waf/ip-blocking).
