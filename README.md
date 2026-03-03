# Startup Simulation – Fullstack Assessment

## Overview

This project implements a single-player, turn-based startup simulation. Each turn represents one business quarter. The player sets pricing, hiring, and salary decisions. The server executes the simulation model and persists updated state in Supabase.

The implementation follows the provided specification closely, with a complete vertical slice: decisions are submitted, processed server-side, persisted, and rendered on the dashboard.

---

## Tech Stack

- Next.js (App Router)
- Supabase (Authentication + PostgreSQL database)
- Chart.js (Quarterly profit visualization)

---

## Setup Instructions (Under 5 Commands)

1. Clone repository
2. Run `npm install`
3. Create `.env.local` with:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
4. Run `npm run dev`
5. Visit `http://localhost:3000`

---

## Architecture Decisions

Simulation logic is implemented entirely in a server API route. The client collects user decisions and renders results, but does not compute outcomes. This ensures server-authoritative state and prevents client-side manipulation.

Game state is persisted in Supabase and survives full page reloads. The schema reflects the domain clearly with separate `games` and `game_history` tables.

---

## Tradeoffs

The provided simulation model is intentionally simplified and produces strong positive scaling under many conditions due to multiplicative demand mechanics. I chose to preserve the official formulas to remain faithful to the specification. With more time, I would explore balancing adjustments to introduce deeper strategic tradeoffs.