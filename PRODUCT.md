# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Small software teams (roughly 2–15 people) who plan and track work together in a browser: developers, leads and collaborators who create projects, file issues, assign them and move them across a board. A second, equally important audience is people evaluating the project itself (recruiters, clients, peers), who judge the engineering and design quality of the product.

## Product Purpose

DevFlow is a developer-first issue tracker. Teams create workspaces, invite members, spin up projects and manage issues on a live Kanban board where drags, cursors and updates are synchronised across connected clients. Success means a team can run real work in it daily, and that the product itself demonstrates strong engineering and design craft.

## Positioning

Two things together: real-time collaboration on the board (live presence, remote cursors and drag ghosts) and deliberate simplicity (workspaces, projects, issues, members, notifications, without tracker bloat).

## Operating Context

- Multi-tenant workspaces with roles (ADMIN, MEMBER, VIEWER); members join by emailed invitation; email verification and Google sign-in are supported.
- Core objects: workspaces, projects, issues (status TODO / IN_PROGRESS / IN_REVIEW / DONE, priority URGENT / HIGH / MEDIUM / LOW, assignee, due date, activity log), comments, notifications.
- Deployed: client on Vercel, API on Render's free tier (cold starts after idle; a keep-alive ping exists), Postgres on Neon, Redis for sockets and queues.

## Capabilities and Constraints

- Stack is fixed: React 19, Vite, Tailwind CSS 4, TanStack Query, Zustand, React Router 7, Socket.IO client, dnd-kit. The redesign happens inside the existing client; no framework change.
- Light and dark themes with a toggle (system default) are required.
- Redesign scope is everything, delivered in phases: design system first, then the app (dashboard, board, issues, members, notifications), then landing page and auth screens.
- Mobile/touch support and a stated accessibility standard have not been set as hard requirements; treat as undecided, not as exclusions.

## Brand Commitments

- The name "DevFlow" and its existing logo stay.
- The current "drafting sheet" look (grid overlay, registration marks, monospaced labels) is explicitly rejected and is to be replaced entirely, not refined.

## Evidence on Hand

- A working product with real screens (landing, auth, dashboard, board, members, notifications) and a README describing architecture.
- No customer testimonials, usage numbers or benchmarks exist; none may be invented in copy.

## Product Principles

1. Real-time presence is the signature; the interface should make collaboration visible without noise.
2. Stay small: every screen should serve creating, finding, moving or discussing an issue.
3. Speed is a feature: the app must feel instant, including honest, informative states while the free-tier backend wakes up.
4. It must work as a real tool and read as a crafted showcase at the same time.
