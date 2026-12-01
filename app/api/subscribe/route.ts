const success = "Check your inbox to confirm your subscription.";
const failure = "We couldn’t complete your signup. Please try again.";

function json(ok: boolean, message: string, status = 200) {
  return Response.json({ ok, message }, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return json(false, "Please submit the form again.", 415);
  if (Number(request.headers.get("content-length") || 0) > 8192) return json(false, "Please submit the form again.", 413);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json(false, "This signup request was not accepted.", 403);
  const raw = await request.text();
  if (raw.length > 8192) return json(false, "Please submit the form again.", 413);
  let input: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid JSON");
    input = parsed as Record<string, unknown>;
  } catch {
    return json(false, "Please enter a valid email address.", 400);
  }
  if (typeof input.website === "string" && input.website.trim()) return json(true, success);
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(false, "Please enter a valid email address.", 400);
  if (input.consent !== true) return json(false, "Please confirm that you want to receive the Dawn Briefing.", 400);

  const key = process.env.BREVO_API_KEY?.trim();
  const listId = Number(process.env.BREVO_LIST_ID);
  const templateId = Number(process.env.BREVO_TEMPLATE_ID);
  const redirectionUrl = process.env.BREVO_REDIRECTION_URL?.trim();
  if (!key || !Number.isSafeInteger(listId) || listId < 1 || !Number.isSafeInteger(templateId) || templateId < 1 || !redirectionUrl || !/^https:\/\//.test(redirectionUrl)) {
    return json(false, "Newsletter signup is being configured. Please try again soon.", 503);
  }
  try {
    const response = await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", "api-key": key },
      body: JSON.stringify({ email, includeListIds: [listId], redirectionUrl, templateId }),
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error(`Brevo signup failed with HTTP ${response.status}.`);
      return json(false, failure, 502);
    }
    return json(true, success);
  } catch {
    console.error("Brevo signup request failed.");
    return json(false, failure, 502);
  }
}
