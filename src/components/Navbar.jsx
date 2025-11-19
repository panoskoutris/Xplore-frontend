/**
 * Navbar Component
 * Navigation bar with auth controls
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks';
import Button from './Button.jsx';
import './Navbar.css';

/**
 * Navbar component
 */
const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <img src="/logo.png" alt="Xplore Logo" className="navbar-logo" />
        </Link>

        <div className="navbar-menu">
          {isAuthenticated ? (
            <>
              <span className="navbar-user">
                👤 {user?.name || 'User'}
                {user?.role && (
                  <span className="navbar-role">
                    ({user.role})
                  </span>
                )}
              </span>
              <Button variant="ghost" size="small" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

