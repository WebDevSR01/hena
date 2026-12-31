# HENA web

Two Next.js applications on one shared design system, built against the HENA platform API.

    apps/bazaar      Offer 1 — the Bazaar marketplace web app
    packages/ui      @hena/ui — shared design system (tokens + components)

`apps/hena` (Offer 2) joins later and consumes the same `@hena/ui`.

## Run

    npm install
    npm run dev:bazaar

## Design sources

Tokens are derived from the client's approved material, not invented:

- Stage G Brand Standards Manual v1.2 — Lato for UI and body, EB Garamond for
  editorial display; Cipher Blue #263F4D, Midnight Ink #162432, Paper #EEE9E0
- The Dendera concept and the existing production stylesheets in the legacy
  repository, which supplied the working palette (sand, teal, clay) and the
  editorial layout language

The role-flow prototype is a behaviour and endpoint reference only. Its own
colours and fonts are not the approved design and are not used here.
