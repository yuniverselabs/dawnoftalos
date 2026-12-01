import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import {
  blockedKey,
  blockedLocationKey,
  clientIp,
  countryName,
  locationLabel,
  OBSERVATORY_COOKIE,
  observatoryReady,
  parseLocationHash,
  readSession,
  recentVisits,
  redis,
  securityEvents,
  totalKey,
  type GeoLocation,
} from "@/lib/observatory";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Observatory", robots: { index: false, follow: false } };

const PAGE_SIZE = 20;
type PageKey = "flagged" | "visitors" | "blocked" | "events";
type Query = Partial<Record<PageKey | "page", string>>;

function requestedPage(value?: string) {
  const page = Number(value || 1);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

function paginate<T>(rows: T[], requested: number) {
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(requested, pages);
  return { page, pages, rows: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: rows.length };
}

function pageHref(query: Query, key: PageKey, page: number) {
  const params = new URLSearchParams();
  for (const current of ["flagged", "visitors", "blocked", "events"] as PageKey[]) {
    const value = current === key ? page : requestedPage(query[current] || (current === "visitors" ? query.page : undefined));
    if (value > 1) params.set(current, String(value));
  }
  return `/observatory${params.size ? `?${params}` : ""}#${key}`;
}

function Pager({ query, name, page, pages, total }: { query: Query; name: PageKey; page: number; pages: number; total: number }) {
  return <nav className="observatory-pagination" aria-label={`${name} pages`}>
    {page > 1 ? <Link href={pageHref(query, name, page - 1)}>Previous</Link> : <span />}
    <span>Page {page} of {pages} · {total} records</span>
    {page < pages ? <Link href={pageHref(query, name, page + 1)}>Next</Link> : <span />}
  </nav>;
}

function countBy(rows: string[]) {
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row, (counts.get(row) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function LocationFields({ location }: { location: GeoLocation }) {
  return <>
    <input type="hidden" name="country" value={location.country} />
    <input type="hidden" name="region" value={location.region} />
    <input type="hidden" name="city" value={location.city || "Unknown"} />
  </>;
}

export default async function Observatory({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const session = readSession((await cookies()).get(OBSERVATORY_COOKIE)?.value);
  if (!observatoryReady()) return <main id="main-content" className="observatory"><h1>Observatory</h1><p>Private operations console is awaiting server configuration.</p></main>;
  if (!session) return <main id="main-content" className="observatory"><h1>Observatory</h1><p>Private site activity and security.</p><form action="/api/observatory/auth" method="post"><label>Password <input name="password" type="password" autoComplete="current-password" required /></label><button type="submit">Sign in</button></form></main>;

  let visits: Awaited<ReturnType<typeof recentVisits>> = [];
  let blocked: string[] = [];
  let blockedLocations: Record<string, GeoLocation> = {};
  let allTime = 0;
  let events: Awaited<ReturnType<typeof securityEvents>> = [];
  let error = "";
  try {
    const [visitRows, blockedRows, total, eventRows, locationRows] = await Promise.all([
      recentVisits(), redis(["SMEMBERS", blockedKey()]), redis(["GET", totalKey()]), securityEvents(), redis(["HGETALL", blockedLocationKey()]),
    ]);
    visits = visitRows;
    blocked = Array.isArray(blockedRows) ? blockedRows.map(String).sort() : [];
    allTime = Number(total || 0);
    events = eventRows;
    blockedLocations = parseLocationHash(locationRows);
  } catch { error = "The activity store is temporarily unavailable."; }

  const requestIp = clientIp(await headers());
  const pages = visits.filter((visit) => visit.kind === "page");
  const today = new Date().toISOString().slice(0, 10);
  const recentLocationByIp = new Map(visits.filter((visit) => visit.ip !== "unknown").map((visit) => [visit.ip, visit]));
  const flaggedByIp = new Map<string, { ip: string; attempts: number; latest: (typeof visits)[number] }>();
  for (const visit of visits.filter((item) => item.kind === "suspicious" && item.ip !== "unknown")) {
    const row = flaggedByIp.get(visit.ip);
    if (row) row.attempts += 1;
    else flaggedByIp.set(visit.ip, { ip: visit.ip, attempts: 1, latest: visit });
  }
  const flagged = [...flaggedByIp.values()].sort((a, b) => b.attempts - a.attempts || b.latest.at.localeCompare(a.latest.at));
  const flaggedPage = paginate(flagged, requestedPage(query.flagged));
  const visitorPage = paginate(visits, requestedPage(query.visitors || query.page));
  const blockedPage = paginate(blocked, requestedPage(query.blocked));
  const eventPage = paginate(events, requestedPage(query.events));
  const pathCounts = countBy(pages.map((visit) => visit.path));
  const countryCounts = countBy(pages.map((visit) => countryName(visit.country)));
  const regionCounts = countBy(pages.map((visit) => locationLabel({ country: visit.country, region: visit.region })));
  const deviceCounts = countBy(pages.map((visit) => visit.device));

  return <main id="main-content" className="observatory">
    <header><div><p className="eyebrow">Private operations</p><h1>Observatory</h1><p>Latest 30 days · refreshed {new Date().toISOString().slice(0, 16).replace("T", " ")} UTC</p></div><form action="/api/observatory/auth" method="post"><input type="hidden" name="csrf" value={session.csrf} /><input type="hidden" name="action" value="logout" /><button type="submit">Sign out</button></form></header>
    {error && <p role="alert">{error}</p>}
    <div className="observatory-stats"><div><strong>{allTime}</strong><span>All-time page requests</span></div><div><strong>{pages.filter((visit) => visit.at.startsWith(today)).length}</strong><span>Today</span></div><div><strong>{new Set(pages.map((visit) => visit.ip).filter((ip) => ip !== "unknown")).size}</strong><span>Unique IPs in recent records</span></div><div><strong>{visits.filter((visit) => visit.kind === "suspicious").length + events.length}</strong><span>Security events</span></div></div>

    <div className="observatory-columns observatory-summary">
      <section><h2>Countries</h2><ol>{countryCounts.slice(0, 10).map(([label, count]) => <li key={label}>{label} <strong>{count}</strong></li>)}</ol>{!countryCounts.length && <p>No visits recorded yet.</p>}</section>
      <section><h2>Regions</h2><ol>{regionCounts.slice(0, 10).map(([label, count]) => <li key={label}>{label} <strong>{count}</strong></li>)}</ol>{!regionCounts.length && <p>No visits recorded yet.</p>}</section>
      <section><h2>Devices</h2><ol>{deviceCounts.map(([label, count]) => <li key={label}>{label} <strong>{count}</strong></li>)}</ol>{!deviceCounts.length && <p>No visits recorded yet.</p>}</section>
      <section><h2>Popular paths</h2><ol>{pathCounts.slice(0, 20).map(([path, count]) => <li key={path}>{path} <strong>{count}</strong></li>)}</ol>{!pathCounts.length && <p>No visits recorded yet.</p>}</section>
    </div>

    <section id="flagged"><h2>Flagged activity</h2><p>Common exploit paths are flagged automatically. Blocking remains manual to reduce false positives.</p><div className="observatory-scroll"><table><thead><tr><th scope="col">IP</th><th scope="col">Attempts</th><th scope="col">Latest path</th><th scope="col">Latest time</th><th scope="col">Location</th><th scope="col">Action</th></tr></thead><tbody>{flaggedPage.rows.map((item) => <tr key={item.ip}><td>{item.ip}</td><td>{item.attempts}</td><td>{item.latest.path}</td><td>{item.latest.at}</td><td>{locationLabel(item.latest)}</td><td>{item.ip === requestIp ? <span>Current session</span> : <form action="/api/observatory/block" method="post"><input type="hidden" name="csrf" value={session.csrf} /><input type="hidden" name="ip" value={item.ip} /><input type="hidden" name="action" value={blocked.includes(item.ip) ? "unblock" : "block"} /><LocationFields location={item.latest} /><button type="submit">{blocked.includes(item.ip) ? "Unblock" : "Block"}</button></form>}</td></tr>)}</tbody></table></div><Pager query={query} name="flagged" {...flaggedPage} /></section>

    <section id="visitors"><h2>Recent visitors</h2><p>Requests are retained for up to 30 days. City, state or region, and country are approximate IP-based locations supplied by Vercel.</p><div className="observatory-scroll"><table><thead><tr><th scope="col">Time (UTC)</th><th scope="col">IP</th><th scope="col">City</th><th scope="col">State or region</th><th scope="col">Country</th><th scope="col">Device</th><th scope="col">Path</th><th scope="col">Action</th></tr></thead><tbody>{visitorPage.rows.map((visit, index) => <tr key={`${visit.at}-${index}`}><td>{visit.at}</td><td>{visit.ip}</td><td>{visit.city || "Unknown"}</td><td>{visit.region}</td><td>{countryName(visit.country)}</td><td>{visit.device}</td><td>{visit.path}</td><td>{visit.ip !== "unknown" && (visit.ip === requestIp ? <span>Current session</span> : <form action="/api/observatory/block" method="post"><input type="hidden" name="csrf" value={session.csrf} /><input type="hidden" name="ip" value={visit.ip} /><input type="hidden" name="action" value={blocked.includes(visit.ip) ? "unblock" : "block"} /><LocationFields location={visit} /><button type="submit">{blocked.includes(visit.ip) ? "Unblock" : "Block"}</button></form>)}</td></tr>)}</tbody></table></div><Pager query={query} name="visitors" {...visitorPage} /></section>

    <section id="blocked"><h2>Blocked IP addresses</h2><div className="observatory-scroll"><table><thead><tr><th scope="col">IP</th><th scope="col">Last known location</th><th scope="col">Action</th></tr></thead><tbody>{blockedPage.rows.map((ip) => { const location = blockedLocations[ip] || recentLocationByIp.get(ip); return <tr key={ip}><td>{ip}</td><td>{location ? locationLabel(location) : "Unknown"}</td><td><form action="/api/observatory/block" method="post"><input type="hidden" name="csrf" value={session.csrf} /><input type="hidden" name="ip" value={ip} /><input type="hidden" name="action" value="unblock" /><button type="submit">Unblock</button></form></td></tr>; })}</tbody></table></div><form action="/api/observatory/block" method="post"><input type="hidden" name="csrf" value={session.csrf} /><input type="hidden" name="action" value="block" /><label>Block an IP <input name="ip" placeholder="IPv4 or IPv6" required /></label><button type="submit">Block IP</button></form><Pager query={query} name="blocked" {...blockedPage} /></section>

    <section id="events"><h2>Failed admin logins</h2><div className="observatory-scroll"><table><thead><tr><th scope="col">Time (UTC)</th><th scope="col">IP</th><th scope="col">City</th><th scope="col">State or region</th><th scope="col">Country</th></tr></thead><tbody>{eventPage.rows.map((item, index) => <tr key={`${item.at}-${index}`}><td>{item.at}</td><td>{item.ip}</td><td>{item.city || "Unknown"}</td><td>{item.region}</td><td>{countryName(item.country)}</td></tr>)}</tbody></table></div><Pager query={query} name="events" {...eventPage} /></section>
  </main>;
}
