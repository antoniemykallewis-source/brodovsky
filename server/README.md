# Optional inquiry delivery

Until you configure this, the site opens a draft in the visitor’s email app. This Worker has no live credentials. It sends plain-text inquiries through Resend to one fixed inbox. It never books a tour or sends visitors automatic replies.

1. After approval, verify your sender domain with Resend. Create a sending-only key scoped to that domain. Choose the receiving inbox and review the site’s privacy notice and provider retention settings.
2. In this directory, copy `wrangler.example.jsonc` to `wrangler.jsonc`. Set `SITE_ORIGIN` to the site’s exact HTTPS origin, without a path or trailing slash. Use a unique rate-limit namespace ID within the Cloudflare account.
3. With an authorized Cloudflare account and Wrangler 4, run `npx wrangler deploy` here. The endpoint rejects requests until configured. Add each secret interactively with `npx wrangler secret put RESEND_API_KEY`, `npx wrangler secret put INQUIRY_FROM`, and `npx wrangler secret put INQUIRY_TO`. Use bare email addresses for the last two values. Never put these secrets in the frontend, Git, or a build log.
4. Set the **frontend build variable** `VITE_INQUIRY_ENDPOINT` to the Worker’s full HTTPS URL ending in `/inquiry`, then rebuild the frontend. Only this public URL belongs in the frontend. Send one approved test from the allowed site and confirm receipt and reply handling before launch. Remove the variable and rebuild to restore draft-only mode.

The Worker checks the browser origin, JSON body, hidden spam field, contact details and Pacific tour dates. The rate limit allows five submissions per minute per IP at each Cloudflare location. Origin checks do not authenticate callers. Monitor provider quotas and add abuse protection if necessary. The Worker never logs message bodies. A success confirms provider acceptance, not inbox delivery.

Run `node --test worker.test.mjs` for offline tests with a simulated mail provider.
