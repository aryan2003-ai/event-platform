import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { org, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        EventHub
      </Link>
      <div className="navbar-links">
        {org ? (
          <>
            <span style={{ fontSize: '14px', color: '#cbd5e1' }}>
              Hi, {org.name}
            </span>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/create-event">Create Event</Link>
            <button onClick={handleLogout} className="btn btn-danger btn-sm">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register Org</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
