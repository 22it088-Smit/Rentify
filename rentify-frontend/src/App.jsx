import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './pages/Auth';
import { GoogleOAuthProvider } from '@react-oauth/google';

function App() {
  // Replace this string with your actual Client ID from Google Cloud Console
  const GOOGLE_CLIENT_ID = "371176437553-gf53ms15c4upgalljneb86k1tkpkcdci.apps.googleusercontent.com";

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Router>
        <div className="App">
          <Routes>
            {/* Default path shows our Aesthetic Auth Page */}
            <Route path="/auth" element={<Auth />} />
            
            {/* Redirect empty path to auth for now */}
            <Route path="/" element={<Navigate to="/auth" />} />
            
            {/* Future Dashboard Routes */}
            {/* <Route path="/dashboard" element={<Dashboard />} /> */}
          </Routes>
        </div>
      </Router>
    </GoogleOAuthProvider>
  );
}

export default App;