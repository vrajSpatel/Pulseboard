import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import './index.css';
import { AuthProvider, useAuth } from './lib/auth';
import Layout from './components/Layout';
import Board from './pages/Board';
import NewIdea from './pages/NewIdea';
import IdeaPage from './pages/IdeaPage';
import Roadmap from './pages/Roadmap';
import Changelog from './pages/Changelog';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Prioritize from './pages/Prioritize';
import Duplicates from './pages/Duplicates';

function PmOnly() {
  const { isPm } = useAuth();
  return isPm ? <Outlet /> : <Navigate to="/login" replace />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Board />} />
            <Route path="new" element={<NewIdea />} />
            <Route path="ideas/:id" element={<IdeaPage />} />
            <Route path="roadmap" element={<Roadmap />} />
            <Route path="changelog" element={<Changelog />} />
            <Route path="login" element={<Login />} />
            <Route element={<PmOnly />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="prioritize" element={<Prioritize />} />
              <Route path="duplicates" element={<Duplicates />} />
            </Route>
            <Route path="*" element={<p>Page not found.</p>} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
