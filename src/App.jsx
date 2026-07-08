import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppThemeProvider } from './hooks/useThemeMode';
import LandingPage from './pages/LandingPage';
import DashboardLayoutWrapper from './pages/DashboardLayoutWrapper';
import DashboardPage from './pages/DashboardPage';
import JunctionDetailsPage from './pages/JunctionDetailsPage';
import RoadNetworkPage from './pages/RoadNetworkPage';
import TrafficAnalysisPage from './pages/TrafficAnalysisPage';
import MovementAnalysisPage from './pages/MovementAnalysisPage';
import HistoricalAnalysisPage from './pages/HistoricalAnalysisPage';
import Tier2ValidationPage from './pages/Tier2ValidationPage';
import AIInsightsPage from './pages/AIInsightsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <AppThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/analysis/:junctionId" element={<DashboardLayoutWrapper />}>
            <Route index element={<DashboardPage />} />
            <Route path="junction-details" element={<JunctionDetailsPage />} />
            <Route path="road-network" element={<RoadNetworkPage />} />
            <Route path="traffic-analysis" element={<TrafficAnalysisPage />} />
            <Route path="movement-analysis" element={<MovementAnalysisPage />} />
            <Route path="historical-analysis" element={<HistoricalAnalysisPage />} />
            <Route path="tier2-validation" element={<Tier2ValidationPage />} />
            <Route path="ai-insights" element={<AIInsightsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="/" element={<LandingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppThemeProvider>
  );
}
