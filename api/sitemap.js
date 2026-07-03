// Vercel serverless function — generates dynamic sitemap with team pages
const BASE = 'https://www.malonogometniturnirpodstrana.hr';
const API  = 'https://turnir-backend.onrender.com';

const staticUrls = [
  { loc: `${BASE}/`,            changefreq: 'daily',   priority: '1.0' },
  { loc: `${BASE}/matches`,     changefreq: 'daily',   priority: '0.9' },
  { loc: `${BASE}/bracket`,     changefreq: 'weekly',  priority: '0.8' },
  { loc: `${BASE}/teams`,       changefreq: 'weekly',  priority: '0.8' },
  { loc: `${BASE}/top-scorers`, changefreq: 'daily',   priority: '0.7' },
  { loc: `${BASE}/news`,        changefreq: 'daily',   priority: '0.7' },
  { loc: `${BASE}/players`,     changefreq: 'weekly',  priority: '0.6' },
  { loc: `${BASE}/sponsors`,    changefreq: 'monthly', priority: '0.5' },
  { loc: `${BASE}/regulations`, changefreq: 'monthly', priority: '0.5' },
  { loc: `${BASE}/about`,       changefreq: 'monthly', priority: '0.5' },
  { loc: `${BASE}/winners`,     changefreq: 'yearly',  priority: '0.4' },
];

function urlEntry({ loc, changefreq, priority, lastmod }) {
  const today = new Date().toISOString().split('T')[0];
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod ?? today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

export default async function handler(req, res) {
  try {
    // Fetch all teams from the backend (global search with empty query returns all)
    const r = await fetch(`${API}/api/public/teams/search-global?q=`);
    const teams = r.ok ? await r.json() : [];

    const teamEntries = Array.isArray(teams)
      ? teams.map(t => urlEntry({
          loc: `${BASE}/teams/${t.team_id}`,
          changefreq: 'weekly',
          priority: '0.6',
        }))
      : [];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrls.map(u => urlEntry(u)).join('\n')}
${teamEntries.join('\n')}
</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    res.status(200).send(xml);
  } catch (err) {
    res.status(500).send('Sitemap generation failed');
  }
}
