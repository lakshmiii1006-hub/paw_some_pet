
import React, { useState, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from 'react-router-dom';

import MatcherPage from './pages/MatcherPage';
import AdoptionPage from './pages/AdoptionPage';
import AdminDashboard from './pages/AdminDashboard';
import AuthPage from './pages/AuthPage';
import MyListings from './pages/MyListings';
import AddPetListing from './pages/AddPetList';
import ReportAnimal from './pages/ReportAnimal';
import RescueTracking from './pages/RescueTracking';
import ProviderRegistration from './pages/ProviderRegistration';
import ProviderDashboard from './pages/ProviderDashboard';

import Header from './components/Header';
import Footer from './components/Footer';

// Backend API connection
const API_BASE = (
  import.meta.env.VITE_API_URL ||
  'https://paw-some-pet.onrender.com'
).replace(/\/+$/, '');

const API_BASE_URL = `${API_BASE}/api/ai`;

// Common function to communicate with Gemini through Express
async function callAI(endpoint, body = {}) {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'AI request failed');
  }

  return data.text;
}

function NavigationWrapper() {
  const navigate = useNavigate();

  // Authentication state
  const [authUser, setAuthUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('authUser')) || null;
    } catch {
      return null;
    }
  });

  // Update authentication state after login/logout
  useEffect(() => {
    const updateAuthUser = () => {
      try {
        setAuthUser(
          JSON.parse(sessionStorage.getItem('authUser')) || null
        );
      } catch {
        setAuthUser(null);
      }
    };

    window.addEventListener('auth-change', updateAuthUser);

    return () => {
      window.removeEventListener('auth-change', updateAuthUser);
    };
  }, []);

  // Logout function
  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('authUser');
    sessionStorage.removeItem('adminToken');

    setAuthUser(null);
    navigate('/login');
  };

  // AI Pet Matcher state
  const [profile, setProfile] = useState({
    housing: 'Apartment',
    workHours: 'Remote (0-2 hours away)',
    activityLevel: 'Moderate walks',
    hasChildren: 'No',
    experience: 'Beginner'
  });

  const [matchResult, setMatchResult] = useState(null);
  const [isMatchLoading, setIsMatchLoading] = useState(false);

  // AI Pet Matcher action
  const handleQuizSubmit = async (e) => {
    e.preventDefault();

    setIsMatchLoading(true);
    setMatchResult(null);

    try {
      const result = await callAI('match', {
        profile: profile
      });

      setMatchResult(result);
    } catch (err) {
      console.error('Matcher Error:', err);
      setMatchResult(`API Error: ${err.message}`);
    } finally {
      setIsMatchLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FFF8EA] font-sans">

      {/* SHARED HEADER */}
      <Header
        authUser={authUser}
        handleLogout={handleLogout}
      />

      {/* MAIN CONTENT */}
      {/* Top padding reserves space for the fixed header */}
      <main className="w-full flex-1 pt-[92px]">
        <section className="w-full">

          <Routes>

            {/* Rescue Provider Registration */}
            <Route
              path="/provider-registration"
              element={
                authUser &&
                ['rescuer', 'shelter'].includes(authUser.role)
                  ? <ProviderRegistration />
                  : <Navigate to="/login" replace />
              }
            />

            {/* AI Pet Matcher */}
            <Route
              path="/"
              element={
                <MatcherPage
                  profile={profile}
                  setProfile={setProfile}
                  handleQuizSubmit={handleQuizSubmit}
                  isMatchLoading={isMatchLoading}
                  matchResult={matchResult}
                />
              }
            />

            {/* Adoption Gallery */}
            <Route
              path="/adoption"
              element={<AdoptionPage />}
            />

            {/* Admin Dashboard */}
            <Route
              path="/admin"
              element={
                authUser?.role === 'admin'
                  ? <AdminDashboard />
                  : <Navigate to="/login" replace />
              }
            />

            {/* Login and Register */}
            <Route
              path="/login"
              element={<AuthPage />}
            />

            {/* My Listings */}
            <Route
              path="/my-listings"
              element={
                authUser &&
                ['owner', 'rescuer', 'shelter'].includes(authUser.role)
                  ? <MyListings />
                  : <Navigate to="/login" replace />
              }
            />

            {/* Add Pet Listing */}
            <Route
              path="/add-pet"
              element={
                authUser &&
                ['owner', 'rescuer', 'shelter'].includes(authUser.role)
                  ? <AddPetListing />
                  : <Navigate to="/login" replace />
              }
            />

            {/* Public Animal Rescue Reporting */}
            <Route
              path="/report-animal"
              element={<ReportAnimal />}
            />

            {/* Public Rescue Tracking */}
            <Route
              path="/track-rescue"
              element={<RescueTracking />}
            />

            {/* Rescue Provider Dashboard */}
            <Route
              path="/provider-dashboard"
              element={
                authUser &&
                ['rescuer', 'shelter'].includes(authUser.role)
                  ? <ProviderDashboard />
                  : <Navigate to="/login" replace />
              }
            />

          </Routes>

        </section>
      </main>

      {/* SHARED FOOTER */}
      <Footer />

    </div>
  );
}

// Main Application
function App() {
  return (
    <BrowserRouter>
      <NavigationWrapper />
    </BrowserRouter>
  );
}

export default App;
