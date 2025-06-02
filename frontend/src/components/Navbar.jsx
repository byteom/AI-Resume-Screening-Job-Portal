import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/dashboard" className="nav-logo">
          Job Portal
        </Link>
        
        <div className="nav-menu">
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          
          {user.user_type === 'recruiter' ? (
            <>
              <Link to="/recruiter-dashboard" className="nav-link">Dashboard</Link>
              <Link to="/post-job" className="nav-link">Post Job</Link>
              <Link to="/applications" className="nav-link">Applications</Link>
            </>
          ) : (
            <>
              <Link to="/jobs" className="nav-link">Browse Jobs</Link>
              <Link to="/applications" className="nav-link">My Applications</Link>
            </>
          )}
          
          <span className="nav-user">Hello, {user.name}</span>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;