import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect recruiters to their specialized dashboard
    if (user.user_type === 'recruiter') {
      navigate('/recruiter-dashboard');
    }
  }, [user.user_type, navigate]);

  // Show student dashboard
  if (user.user_type === 'student') {
    return (
      <div>
        <Navbar />
        <div className="dashboard-container">
          <h1>Welcome, {user.name}!</h1>
          
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h3>Browse Jobs</h3>
              <p>Find and apply for job opportunities with AI-powered resume analysis</p>
              <Link to="/jobs" className="btn-primary">Browse Jobs</Link>
            </div>
            
            <div className="dashboard-card">
              <h3>My Applications</h3>
              <p>Track your job applications and AI feedback</p>
              <Link to="/applications" className="btn-primary">My Applications</Link>
            </div>
          </div>

          <div className="info-section">
            <h3>How it works:</h3>
            <div className="steps">
              <div className="step">
                <span className="step-number">1</span>
                <p>Browse available job opportunities</p>
              </div>
              <div className="step">
                <span className="step-number">2</span>
                <p>Upload your resume when applying</p>
              </div>
              <div className="step">
                <span className="step-number">3</span>
                <p>Get instant AI feedback (need 60+ score to apply)</p>
              </div>
              <div className="step">
                <span className="step-number">4</span>
                <p>Track your application status</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state for recruiters (while redirecting)
  return (
    <div>
      <Navbar />
      <div className="dashboard-container">
        <p>Redirecting to recruiter dashboard...</p>
      </div>
    </div>
  );
};

export default Dashboard;