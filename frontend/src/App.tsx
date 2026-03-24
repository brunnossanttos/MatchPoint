import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import TeamsPage from './pages/TeamsPage';
import ChampionshipsPage from './pages/ChampionshipsPage';
import ChampionshipDetailPage from './pages/ChampionshipDetailPage';
import MatchFormPage from './pages/MatchFormPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000 } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/championships" element={<ChampionshipsPage />} />
            <Route path="/championships/:id" element={<ChampionshipDetailPage />} />
            <Route path="/championships/:id/matches/new" element={<MatchFormPage />} />
            <Route path="/championships/:id/matches/:matchId/edit" element={<MatchFormPage />} />
            <Route path="/teams" element={<TeamsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
