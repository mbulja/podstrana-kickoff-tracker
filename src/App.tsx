import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Index from "./pages/Index";
import TopScorers from "./pages/TopScorers";
import Teams from "./pages/Teams";
import Matches from "./pages/Matches";
import Sponsors from "./pages/Sponsors";
import AboutUs from "./pages/AboutUs";
import PastWinners from "./pages/PastWinners";
import Bracket from "./pages/Bracket";
import Regulations from "./pages/Regulations";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminMatches from "./pages/admin/AdminMatches";
import AdminTeams from "./pages/admin/AdminTeams";
import AdminPlayers from "./pages/admin/AdminPlayers";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminRounds from "./pages/admin/AdminRounds";
import AdminSponsors from "./pages/admin/AdminSponsors";
import AdminNews from "./pages/admin/AdminNews";
import AdminLiveMatch from "./pages/admin/AdminLiveMatch";
import AdminEditMatch from "./pages/admin/AdminEditMatch";
import AdminBracket from "./pages/admin/AdminBracket";
import AdminSeasons from "./pages/admin/AdminSeasons";
import Players from "./pages/Players";
import AdminTopScorers from "./pages/admin/AdminTopScorers";
import AdminAwards from "./pages/admin/AdminAwards";
import AdminHallOfFame from "./pages/admin/AdminHallOfFame";
import NewsDetailPage from "./pages/NewsDetailPage";
import NewsPage from "./pages/NewsPage";
import MatchDetailPage from "./pages/MatchDetailPage";
import TeamDetailPage from "./pages/TeamDetailPage";
import PlayerDetailPage from "./pages/PlayerDetailPage";
import { TournamentSeasonProvider } from './context/TournamentSeasonContext';
import { useKeepAlive } from './hooks/useKeepAlive';

const queryClient = new QueryClient();

function App() {
  // Add keep-alive hook to prevent server from sleeping
  useKeepAlive();

  return (
    <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TournamentSeasonProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/top-scorers" element={<TopScorers />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/matches" element={<Matches />} />
            <Route path="/bracket" element={<Bracket />} />
            <Route path="/sponsors" element={<Sponsors />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/winners" element={<PastWinners />} />
            <Route path="/regulations" element={<Regulations />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/news/:id" element={<NewsDetailPage />} />
            <Route path="/matches/:id" element={<MatchDetailPage />} />
            <Route path="/teams/:id" element={<TeamDetailPage />} />
            <Route path="/players" element={<Players />} />
            <Route path="/players/:id" element={<PlayerDetailPage />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/matches" element={<AdminMatches />} />
            <Route path="/admin/teams" element={<AdminTeams />} />
            <Route path="/admin/players" element={<AdminPlayers />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/rounds" element={<AdminRounds />} />
            <Route path="/admin/sponsors" element={<AdminSponsors />} />
            <Route path="/admin/news" element={<AdminNews />} />
            <Route path="/admin/bracket" element={<AdminBracket />} />
            <Route path="/admin/seasons" element={<AdminSeasons />} />
            <Route path="/admin/scorer-tiebreaks" element={<AdminTopScorers />} />
            <Route path="/admin/awards" element={<AdminAwards />} />
            <Route path="/admin/hall-of-fame" element={<AdminHallOfFame />} />
            <Route path="/admin/match/:id/live" element={<AdminLiveMatch />} />
            <Route path="/admin/match/:id/edit" element={<AdminEditMatch />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
      </TournamentSeasonProvider>
    </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
