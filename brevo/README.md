# Brevo setup on Vercel

Create a Brevo contact list and a transactional double-opt-in template. Set the confirmation redirect to `https://dawnoftalos.com/newsletter/confirmed/` (or the final production domain).

Set `BREVO_API_KEY`, `BREVO_LIST_ID`, `BREVO_TEMPLATE_ID`, and `BREVO_REDIRECTION_URL` in the Vercel project's **Production** environment. They are read only by the Next.js route handler at `/api/subscribe/`; do not prefix them with `NEXT_PUBLIC_` or commit real values. For local testing, put them in the ignored `.env.local` file.

The signup requires explicit consent and uses a honeypot, same-origin check, request-size limit, and Brevo double opt-in. If the Vercel plan supports it, add a Firewall rate-limit rule for POST requests to `/api/subscribe/`. Test with a fresh email alias after deployment and confirm that the confirmation and unsubscribe links work.

`doi-confirmation.html` is the confirmation-request template. `welcome-newsletter.html` and its text version can be used by a Brevo automation triggered when a contact is added to the confirmed list.
