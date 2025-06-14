
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import Index from './pages/Index';
import Teams from './pages/Teams';
import Bracket from './pages/Bracket';
import TopScorers from './pages/TopScorers';
import PastWinners from './pages/PastWinners';
import Sponsors from './pages/Sponsors';
import AboutUs from './pages/AboutUs';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMatches from './pages/admin/AdminMatches';
import AdminEditMatch from './pages/admin/AdminEditMatch';
import AdminLiveMatch from './pages/admin/AdminLiveMatch';
import AdminTeams from './pages/admin/AdminTeams';
import AdminPlayers from './pages/admin/AdminPlayers';
import NotFound from './pages/NotFound';
import './App.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/bracket" element={<Bracket />} />
            <Route path="/top-scorers" element={<TopScorers />} />
            <Route path="/past-winners" element={<PastWinners />} />
            <Route path="/sponsors" element={<Sponsors />} />
            <Route path="/about-us" element={<AboutUs />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/matches" element={<AdminMatches />} />
            <Route path="/admin/match/:matchId/edit" element={<AdminEditMatch />} />
            <Route path="/admin/match/:matchId/live" element={<AdminLiveMatch />} />
            <Route path="/admin/teams" element={<AdminTeams />} />
            <Route path="/admin/players" element={<AdminPlayers />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
