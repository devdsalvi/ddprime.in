# DD PRIME redesign (production release)

The owner has authorised the production launch, omitting unfinished policy pages and portfolio screenshot placeholders. Outstanding verification and approved policy text remain follow-up work.

## Design and functionality

- Vanilla HTML/CSS/JavaScript. The existing logo is retained; an optimised WebP is used by the redesigned pages. Brand palette: logo-inspired royal blue, red, green and warm gold, balanced with navy and white. Inter and Poppins WOFF2 subsets are served locally with included SIL OFL notices.
- The Sapphire 3D theme uses a generated, high-resolution CGI digital/legal hero illustration (1448×1086), with matching navy studio-light gradients and depth on public service, portfolio and legacy public pages. Two optimized WebP sizes (1448 and 720 pixels wide) allow responsive delivery. Desktop pointer effects are event-driven and time-damped, with cached element geometry and no continuous animation loop. Short section reveals also work on mobile. Reduced motion disables animations and tilting.
- Website and Shopify development share one service page, matching the six requested keyword destinations. Legacy business registrations and tender support are still offered through the homepage/contact flow.
- The enquiry form prepares a WhatsApp draft on the browser; it does not transmit submissions to a DD PRIME backend. The person decides whether to send the draft. Phone is optional to minimise data collection. No sensitive records should be submitted in it.
- The existing Supabase-backed blog, blog URLs, administration page, small-business page, and legacy CSS/JS are retained. Blog Open Graph metadata is supplemented; article metadata is still dependent on the existing client-side fetch.
- No testimonials, client results, ranking claims, or unsupported metrics. Portfolio entries are founder-work examples, without unapproved image placeholders.
- Terms and refund pages have been omitted pending approved wording, and are intentionally excluded from navigation and the XML sitemap. Existing privacy policy substance is retained; an outdated Google Fonts reference has been updated to describe the verified redesigned font and legacy blog dependencies. Owner review is still required.
- Existing sitemap article slugs are preserved. The blog sitemap-sync workflow's fixed URL list includes the new indexable destinations so it will not erase them after a future approved merge. No schedule or workflow triggers changed.

## Local verification

From the repository root:
```sh
python3 tests/verify.py
node tests/enquiry.test.cjs
node tests/motion.test.cjs
node --check assets/redesign.js
node --check blog-post.js
python3 -m http.server 8080
```

Open http://localhost:8080/ to inspect the static pages. Do not enable or use the admin page for testing without authorisation; its existing Supabase integration was not altered.

The static QA suite checks local href/src targets, preserved homepage fragments, unique metadata, canonical URLs, H1 counts, labels, image alt text, valid JSON-LD and sitemap membership. The JS test mocks the DOM and WhatsApp destination to verify message construction, validation and service preselection without sending a message.

Initial homepage assets (uncompressed): roughly 203 KiB total with the full-resolution hero WebP or 143 KiB with the smaller responsive hero WebP, including HTML, CSS, JS, the logo and all three local font weights and excluding HTTP headers. The browser chooses a source based on viewport and pixel density. No remote fonts, analytics, WebGL or third-party libraries on the redesigned homepage. The local Latin WOFF2 subsets total under 48 KiB; other scripts use system fallback fonts. The existing blog still uses third-party dependencies.

## Production follow-up

- Verify responsive layouts on real phones, keyboard navigation, screen readers, mail and WhatsApp handoff. Run Lighthouse mobile and desktop on the actual Vercel preview. LCP <2.5s, CLS <0.1, INP <200ms are targets, not measured claims.
- Check indexable URLs in Search Console after approved deployment. FAQ markup is supplied for semantic clarity; Google rich results are not guaranteed.
- Supply approved screenshots, confirm both Instagram profiles, and provide any genuine testimonials (none shown). Herbal Daily website was reachable, both Instagram profiles could not be independently verified with public access.
- Approve terms and refund wording and review privacy policy, tax/legal scope, exact business address, hours, and any professional qualifications. No unverified address/hours/qualifications are in schema.
- Verify production blog fetching, admin authentication, and Supabase RLS policies separately. No backend or authentication changes are included.
- Consider consent-aware analytics after deciding on provider and privacy requirements. Suggested events: service view, WhatsApp CTA click, call click, email click, enquiry draft preparation. Never collect names, phone numbers, or message contents in analytics. No analytics tracker is installed.
- Production deployment was explicitly authorised through the existing domain and GitHub/Vercel integration. Verify deployment status and public routes.
