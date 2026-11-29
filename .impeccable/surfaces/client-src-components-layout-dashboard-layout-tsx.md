---
version: 1
slug: "client-src-components-layout-dashboard-layout-tsx"
primary_target: "client/src/components/layout/dashboard-layout.tsx"
related_targets: ["client/src/index.css","client/src/features/project/components/KanbanBoard.tsx"]
---

# Surface brief: DevFlow app shell (Operate)

Scope: every authenticated screen (dashboard, projects, Kanban board, my issues, members, notifications, issue drawers/modals). Mode: Operate. The landing page and auth screens get their own Persuade brief later and inherit this world.

Audience/job: small dev teams triaging, moving and discussing issues all day; evaluators judging craft. Task frequency: constant, dense, keyboard and mouse. Constraints: React/Vite/Tailwind 4 stays; light and dark themes with a toggle (system default); DevFlow name and logo stay; the old drafting-sheet look (grid overlay, registration marks, mono kicker labels) is gone.

Unresolved: logo recolour on midnight; whether a command palette earns a place in a later phase.

## Direction contract

THESIS: DevFlow is a rail network: every issue travels a line through stations, and the line you follow burns brightest. Refuses the category default of a grey-violet dark tracker with soft glow, and the old drafting-sheet decoration.

OWN-WORLD: Midnight enamel ground #0B1633 (dark) or porcelain #F4F7FB ground with midnight ink (light); porcelain station ticks; four line inks used as page-scale fields, never as text on light: scarlet #E5362B, cobalt #2C5CE6, amber #F5A623, green #19A974. 1px hairlines, radius 2px max, no glow, no blur. Geist variable with tabular figures, no monospace labels. State also rides fill pattern (solid, hatched, dotted) so it survives greyscale. The brightest ink is reserved for what can be acted on.

STORY: A teammate knows where everything is in one second, follows one person's or project's line, and watches colleagues' changes light up in place. They create, move and open issues without hunting.

FIRST VIEWPORT: Left rail with workspace switcher, projects each drawn as a coloured line, My issues, Members, Notifications. Top bar with breadcrumb, presence stack, search. Board of four stations (To Do, In Progress, In Review, Done) joined by one continuous line along the column heads; dense cards beneath; primary action "New issue" at the top right of the board in the brightest ink.

FORM: Midnight Transit, dealt lead of the bolder re-roll (list position 1 of 6), seed:d65fca8614051dc7. Signature move: follow-the-line. Choosing a person or project lights their issues at full ink and dims the rest to 25%; a remote collaborator's cursor, selection and drag ghost draw in their own line ink.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
