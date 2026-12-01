import { execFileSync } from 'node:child_process';
import { readFileSync, appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const EMAIL_TO = 'andrea.castle@gmail.com';
const severe = new Set(['high', 'critical']);
const stackPackages = ['next', 'react', 'react-dom', 'openai', 'remark', 'remark-html', 'gray-matter', 'eslint-config-next', 'typescript'];

function installedStack() {
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  return stackPackages.flatMap((name) => {
    const version = lock.packages?.[`node_modules/${name}`]?.version;
    return version ? [`${name}@${version}`] : [];
  });
}

function auditFindings(report) {
  if (report.error || !report.vulnerabilities) throw new Error(`npm audit did not return vulnerability data: ${report.error?.summary || 'unknown error'}`);
  return Object.values(report.vulnerabilities).filter((item) => severe.has(item.severity)).map((item) => ({
    source: 'npm audit', package: item.name, severity: item.severity, range: item.range || 'See advisory',
    fix: item.fixAvailable === false ? 'No automatic fix reported' : typeof item.fixAvailable === 'object' ? `Update ${item.fixAvailable.name} to ${item.fixAvailable.version}` : 'Review available update',
    links: [...new Set((item.via || []).filter((via) => typeof via === 'object' && via.url).map((via) => via.url))],
  }));
}

async function advisoryNews() {
  const packages = installedStack();
  const since = new Date(Date.now() - 14 * 86400_000).toISOString().slice(0, 10);
  const query = new URLSearchParams({ type: 'reviewed', ecosystem: 'npm', modified: `>=${since}`, per_page: '100' });
  for (const pkg of packages) query.append('affects[]', pkg);
  const response = await fetch(`https://api.github.com/advisories?${query}`, {
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'dawn-of-talos-security-agent', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
  });
  if (!response.ok) throw new Error(`GitHub Advisory API returned ${response.status}`);
  const advisories = await response.json();
  if (!Array.isArray(advisories)) throw new Error('GitHub Advisory API returned unexpected data');
  return advisories.filter((item) => severe.has(item.severity) && item.github_reviewed_at && !item.withdrawn_at).flatMap((item) =>
    (item.vulnerabilities || []).filter((v) => packages.some((pkg) => pkg.startsWith(`${v.package?.name}@`))).map((v) => ({
      source: 'GitHub reviewed advisory', package: v.package.name, severity: item.severity,
      range: v.vulnerable_version_range || 'See advisory',
      fix: v.first_patched_version ? `First patched: ${v.first_patched_version}` : 'No fixed version listed',
      links: [item.html_url],
    })),
  );
}

function format(findings, note) {
  const lines = ['Dawn of Talos weekly security review', '', `Actionable high/critical findings: ${findings.length}`, ''];
  for (const item of findings) lines.push(`${item.severity.toUpperCase()}: ${item.package} (${item.source})`, `Affected range: ${item.range}`, `Fix: ${item.fix}`, ...item.links.map((url) => `Advisory: ${url}`), '');
  if (note) lines.push(note, '');
  lines.push('Review the advisory and test a fix before deploying. The workflow has not changed the site.');
  return lines.join('\n');
}

async function sendAlert(text) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) throw new Error('High/critical finding needs an email, but RESEND_API_KEY or RESEND_FROM_EMAIL is missing.');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `security-${createHash('sha256').update(text).digest('hex')}` },
    body: JSON.stringify({ from, to: [EMAIL_TO], subject: '[Dawn of Talos] Actionable security advisory', text }),
  });
  if (!response.ok) throw new Error(`Resend alert failed with HTTP ${response.status}`);
}

async function main() {
  let report;
  try { report = JSON.parse(execFileSync('npm', ['audit', '--json'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 })); }
  catch (error) {
    if (!error.stdout) throw error;
    report = JSON.parse(String(error.stdout));
  }
  const audit = auditFindings(report);
  let news = []; let newsNote = '';
  try { news = await advisoryNews(); }
  catch (error) { newsNote = `Official advisory news check unavailable: ${error.message}. Review the vendor advisories manually.`; }
  const seen = new Set();
  const findings = [...audit, ...news].filter((item) => {
    const id = `${item.package}:${item.links[0] || item.range}`;
    if (seen.has(id)) return false;
    seen.add(id); return true;
  });
  const summary = format(findings, newsNote);
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Weekly security review\n\n\`\`\`text\n${summary}\n\`\`\`\n`);
  if (findings.length) await sendAlert(summary);
  if (newsNote) process.exitCode = 1;
}

if (process.argv.includes('--self-test')) {
  const sample = { vulnerabilities: { next: { name: 'next', severity: 'critical', range: '<1.2.3', fixAvailable: { name: 'next', version: '1.2.3' }, via: [{ url: 'https://github.com/advisories/GHSA-test' }] }, harmless: { name: 'harmless', severity: 'low', via: [] } } };
  assert.equal(auditFindings(sample).length, 1);
  assert.match(format(auditFindings(sample), ''), /GHSA-test/);
  console.log('Security parsing self-test passed; no email sent.');
} else main().catch((error) => { console.error(error.message); process.exitCode = 1; });
