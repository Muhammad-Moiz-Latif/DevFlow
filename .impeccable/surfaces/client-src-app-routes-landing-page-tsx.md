---
version: 1
slug: "client-src-app-routes-landing-page-tsx"
primary_target: "client/src/app/routes/landing-page.tsx"
related_targets: []
---

# Surface brief: DevFlow landing page (Persuade)

Scope: the public landing page at `/`. Mode: Persuade. Inherits the Midnight Transit world from the app brief (tokens in index.css); this surface may reach further into the world's material and type scale than the Operate screens.

Audience/job: (1) small dev teams deciding whether to sign up; (2) evaluators (recruiters, clients) judging craft. The visitor should understand within seconds what DevFlow is, why live collaboration matters, and how to start.

Constraints: no invented customers, logos, testimonials, numbers, pricing or plans (none exist). All sample data is labelled synthetic. Primary action: sign up. Secondary: log in. Engineering story ("how it is built") stays a quiet footer note, not a section. Both themes. Reduced motion respected. No artificial loading delay.

Unresolved: whether "free" can be claimed on the button (pricing is undecided, so the button says "Sign up").

## Direction contract

THESIS: The page is a line guide. Its legend of stations, priority glyphs and people's inks is itself the working demo of the product. Refuses the headline-over-subcopy-and-button hero, the row of equal feature cards, fake logo strips and pricing tiers.

OWN-WORLD: Midnight enamel ground (dark) or porcelain (light); porcelain station ticks; four line inks (scarlet, cobalt, amber, green) as page-scale fields for the line, the demo plate and the closing band; Geist variable at display scale (700, tight tracking) for headlines; 1px hairlines, 2px radii, no glow, no gradient text, no blur.

STORY: A visitor reads one line ("Every issue has a line. Follow it."), sees a small board they can actually move cards on while a demo teammate moves others, understands real-time collaboration, then reaches the sign-up button without hunting.

FIRST VIEWPORT: Nav with logo, theme toggle, Log in, Sign up. Left: the headline, one supporting sentence, the Sign up button (brightest ink) and a quiet Log in link. Right: the legend plate, a four-station mini board on one continuous line with a Follow row of four people; clicking a card advances it, clicking a person dims everyone else's cards, a labelled demo teammate moves a card on a timer.

FORM: The Line Book, dealt lead of the surface roll (list position 7 of 7), seed key ad89f54f9a62f3ed4fc1266ec20dd44d. Signature interaction: the working legend. Motion grammar: a card moving to the next station arrives 3px off register and settles into place in 240ms; nothing else moves.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
