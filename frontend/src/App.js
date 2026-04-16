import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './LandingPage';
import InterviewDashboard from './InterviewDashboard';
import InterviewSession from './InterviewSession';
import CodingPortal from './CodingPortal';
import CodingChallenge from './CodingChallenge';
import AuthCard from './AuthCard';
import './App.css';
import Pricing from './Pricing';
import ReportCard from './ReportCard';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Authentication - Login and Signup use the same AuthCard */}
          <Route path="/login" element={<AuthCard />} />
          <Route path="/signup" element={<AuthCard />} />

          {/* Interview Dashboard */}
          <Route path="/dashboard" element={<InterviewDashboard />} />

          {/* Mock Interview Session */}
          <Route path="/interview/:roleId" element={<InterviewSession />} />

          {/* Coding Challenge Section */}
          <Route path="/coding" element={<CodingPortal />} />
          <Route path="/coding/:slug" element={<CodingChallenge />} />

          {/* Final Results/Feedback Section */}
          <Route path="/report" element={<ReportCard />} />

          {/* Catch-all redirect to Landing Page */}
          <Route path="*" element={<Navigate to="/" replace />} />

          <Route path="/pricing" element={<Pricing />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;