import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { org } = useAuth();

  return (
    <div className="container" style={{ textAlign: 'center', marginTop: '50px' }}>
      <div className="card" style={{ maxWidth: '650px', margin: '0 auto', padding: '40px' }}>
        <h1 style={{ marginBottom: '12px', color: '#1e293b' }}>
          Welcome to EventHub
        </h1>
        <p style={{ color: '#555', marginBottom: '24px' }}>
          Create events, customize your event landing page, build dynamic
          registration forms, manage free tickets, and track participants all in
          one place.
        </p>

        {org ? (
          <div className="flex-gap" style={{ justifyContent: 'center' }}>
            <Link to="/dashboard" className="btn btn-primary">
              Go to Dashboard
            </Link>
            <Link to="/create-event" className="btn btn-success">
              Create New Event
            </Link>
          </div>
        ) : (
          <div className="flex-gap" style={{ justifyContent: 'center' }}>
            <Link to="/register" className="btn btn-primary">
              Register Organization
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
