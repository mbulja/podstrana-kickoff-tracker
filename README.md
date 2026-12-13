# Malonogometni turnir Podstrana

Production web platform for a local futsal tournament in Podstrana, Croatia. Visitors follow live match results, the tournament bracket and player statistics, and the organizers run the whole event from an admin panel. The project was also my final thesis.

**Live site:** [ZAMIJENI-LINKOM-NA-STRANICU](https://ZAMIJENI-LINKOM)
**Backend repository:** [ZAMIJENI-LINKOM-NA-BACKEND-REPO](https://github.com/KORISNIK/BACKEND-REPO)

![Home page](screenshots/home.png)
![Admin panel](screenshots/admin.png)

## Features

**Public site**
- Live match results, updated in real time over Socket.IO
- Tournament bracket
- Team and player profiles
- Top scorers table
- News and sponsors
- Hall of Fame of past winners

**Admin panel**
- Seasons, categories, teams and players
- Match management with live score entry
- Awards
- Bracket where winners move to the next round automatically

## Tech stack

- React and TypeScript
- Tailwind CSS and shadcn/ui
- TanStack Query for data fetching
- Socket.IO client for real-time updates
- Deployed on Vercel, with a dynamic sitemap for SEO

## Getting started

Requirements: Node.js [verzija, npr. 20+] and a running instance of the [backend](https://github.com/KORISNIK/BACKEND-REPO).

```bash
git clone https://github.com/KORISNIK/FRONTEND-REPO.git
cd FRONTEND-REPO
npm install
```

Create a `.env` file in the project root:

```
VITE_API_URL=http://localhost:[port]
```

Start the development server:

```bash
npm run dev
```

## Project structure

```
src/
  components/   reusable UI components
  pages/        public pages and admin panel
  ...           [dopuni prema stvarnoj strukturi]
```

## Author

Mate Buljan · [GitHub](https://github.com/KORISNIK) · [LinkedIn](https://linkedin.com/in/KORISNIK)
