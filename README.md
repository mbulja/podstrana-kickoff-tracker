# Malonogometni turnir Podstrana

Production web platform for a local futsal tournament in Podstrana, Croatia. Visitors follow live match results, the tournament bracket and player statistics, and the organizers run the whole event from an admin panel. The project was also my final thesis.

**Live site:** https://www.malonogometniturnirpodstrana.hr/
**Backend repository:** https://github.com/mbulja/turnir-backend

## Features

### Public site
- **Live matches**: today's matches and scores update in real time over Socket.IO
- **Match details**: goals (including own goals), cards and line-ups
- **Teams and players**: profiles with season history, statistics and career totals
- **Tournament bracket**: a visual knockout bracket for each category
- **Top scorers** table for each category
- **News**, **sponsors**, **regulations** and **past winners** (Hall of Fame)
- **Season selector** for browsing earlier tournament years
- SEO: page meta tags (react-helmet-async) and a dynamic `sitemap.xml`

### Admin panel (`/admin`)
- JWT-based login
- Management of seasons, categories, rounds, teams, players, matches, news and sponsors
- **Live match console** for entering goals and cards during a match, pushed instantly to visitors
- **Bracket editor**: link bracket cells to matches; winners advance automatically
- Awards (best player, top scorer, best goalkeeper), Hall of Fame and manual top-scorer tiebreaks
- Image uploads for team photos, news and sponsor logos

## Tech stack

- **React 18** + **TypeScript**, built with **Vite**
- **Tailwind CSS** + **shadcn/ui** (Radix UI)
- **TanStack Query** for data fetching and caching
- **React Router** for routing
- **Socket.IO client** for live updates
- **React Hook Form** + **Zod** for forms and validation
- Deployed on **Vercel**

## Getting started

Requirements: Node.js 18+ and a running instance of the [backend](https://github.com/mbulja/turnir-backend).

```bash
git clone https://github.com/mbulja/podstrana-kickoff-tracker.git
cd podstrana-kickoff-tracker
npm install
```

Create a `.env.local` file in the project root:

```
VITE_API_URL=http://localhost:5000
```

Start the development server:

```bash
npm run dev
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
  pages/        public pages and admin/ pages
  components/   UI components (bracket, match, admin, shadcn ui)
  context/      React context providers
  hooks/        custom hooks
  lib/, utils/  API client and helpers
  types/        TypeScript types
api/sitemap.js  serverless function that generates sitemap.xml
```

## Author

Mate Buljan · [GitHub](https://github.com/mbulja)
