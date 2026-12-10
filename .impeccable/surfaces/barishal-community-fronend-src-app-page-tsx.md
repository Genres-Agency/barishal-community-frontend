---
version: 1
slug: "barishal-community-fronend-src-app-page-tsx"
primary_target: "barishal-community-fronend/src/app/page.tsx"
related_targets: ["barishal-community-fronend/src/components/Navbar.tsx"]
---

# Surface: Home (today's info board) + shared shell

Scope: home route `/` and the shared shell (header, emergency strip, bottom nav, footer), with the world carried into /transit, /healthcare, /services. Visitor mode: Operate (daily lookup; Read for notices).
Audience/job: Barishal residents on budget Android, travellers, patients. Job: get a time, fare, or number and call it in seconds.
Constraints: Bangla default with English toggle; no gradients; icons throughout; content-friendly; low friction; SEO (SSR metadata, JSON-LD, sitemap/robots); keep all hub features working.

## Direction contract

THESIS: Barishal's hand-painted counter signboards as the interface. Each section names itself on a flat painted board with big condensed Bangla lettering, and the plain facts hang beneath on white. Refuses the gradient hero, the card-grid portal and pill-badge clutter.

OWN-WORLD: White ground, ink #121417, signboard bottle green #0A5C45 fields (user changed from cobalt on 2026-12-09; flag green, deepened) carrying white lettering, marigold #F5B700 reserved for the Bangla date and numerals on green, lal red #D92D20 only for live and urgent states. Anek Bangla, condensed heavy for boards and regular width for body. One painted frame line inset inside each board. Ruled rows instead of cards, square-ish corners (4px), no shadows.

STORY: The visitor sees today's date, the next departures, and the helplines, understands that the information is verified and sourced, and taps a door or a call button.

FIRST VIEWPORT: Header with a signboard wordmark. A thin red helpline strip. A bottle-green board reading "আজ বরিশাল" with the date and Bangla day. Under it, on mobile, four flat doors in a 2×2 grid (যাতায়াত, ডাক্তার, সেবা, নোটিশ), then a ruled "next departures" list with a call action on every row. On desktop, the departures list and the doors sit side by side.

FORM: Signboard (সাইনবোর্ড), grounded list position 6 of 7; seed 57d25c7c. Signature interaction: the "এখন ছাড়বে / Leaving soon" marker, where departure rows within 60 minutes of now flip to a red live tag based on the client clock. Motion: none beyond 120ms color transitions; the board lettering is static paint.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
