import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import MapPage from './pages/MapPage';
import SpotDetailPage from './pages/SpotDetailPage';
import AddSpotPage from './pages/AddSpotPage';
import CompetitionsPage from './pages/CompetitionsPage';
import FishDictionaryPage from './pages/FishDictionaryPage';
import AboutPage from './pages/AboutPage';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<MapPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/spot/:id" element={<SpotDetailPage />} />
        <Route path="/add-spot" element={<AddSpotPage />} />
        <Route path="/competitions" element={<CompetitionsPage />} />
        <Route path="/fish-dictionary" element={<FishDictionaryPage />} />
        <Route path="/about" element={<AboutPage />} />
      </Routes>
    </Layout>
  );
}
