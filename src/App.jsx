import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import SendingProfiles from './pages/SendingProfiles';
import EmailTemplates from './pages/EmailTemplates';
import LandingPages from './pages/LandingPages';
import UsersGroups from './pages/UsersGroups';
import Campaigns from './pages/Campaigns';
import CampaignDetail from './pages/CampaignDetail';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sending-profiles" element={<SendingProfiles />} />
          <Route path="/email-templates" element={<EmailTemplates />} />
          <Route path="/landing-pages" element={<LandingPages />} />
          <Route path="/users-groups" element={<UsersGroups />} />
          <Route path="/campaigns" element={<Campaigns />} />
          <Route path="/campaigns/:id" element={<CampaignDetail />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
