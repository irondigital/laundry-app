import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar({ theme, toggleTheme }) {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/auth');
  };

  return (
    <nav className="navbar glass-panel">
      <div style={{ fontWeight: 'bold', fontSize: '1.25rem', color: 'var(--primary)' }}>
        Advanced Laundry
      </div>
      <div className="nav-links" style={{ display: 'flex', alignItems: 'center' }}>
        <button onClick={toggleTheme} className="btn" style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-color)', marginRight: '2rem' }}>
          {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
        </button>

        {token ? (
          <>
            {user?.role === 'admin' ? (
              <Link to="/admin/dashboard">Admin Dashboard</Link>
            ) : (
              <Link to="/user/dashboard">Dashboard</Link>
            )}
            <button onClick={handleLogout} className="btn btn-primary" style={{ marginLeft: '1rem' }}>Logout</button>
          </>
        ) : (
          <Link to="/auth" className="btn btn-primary" style={{ marginLeft: '1rem', color: 'white' }}>Login</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
