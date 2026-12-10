import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { getImageUrl } from '../api/axios';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const { org } = useAuth();
  const [stats, setStats] = useState({
    totalEvents: 0,
    activeEvents: 0,
    totalRegistrations: 0,
  });
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const [recentRegistrations, setRecentRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/events/dashboard');
      setStats(res.data.stats);
      setUpcomingEvents(res.data.upcomingEvents || []);
      setPastEvents(res.data.pastEvents || []);
      setRecentRegistrations(res.data.recentRegistrations || []);
    } catch (err) {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="container">Loading dashboard...</div>;

  return (
    <div className="container">
      {/* Header */}
      <div className="card flex-between">
        <div className="flex-gap">
          {org?.logo && (
            <img
              src={getImageUrl(org.logo)}
              alt={org.name}
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
          )}
          <div>
            <h2>{org?.name} Dashboard</h2>
            <p style={{ color: '#666', fontSize: '14px' }}>{org?.email}</p>
          </div>
        </div>
        <Link to="/create-event" className="btn btn-primary">
          + Create New Event
        </Link>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {/* Stats */}
      <div className="grid-3">
        <div className="stat-box">
          <h2>{stats.totalEvents}</h2>
          <p>Total Events Created</p>
        </div>
        <div className="stat-box">
          <h2>{stats.activeEvents}</h2>
          <p>Active (Published) Events</p>
        </div>
        <div className="stat-box">
          <h2>{stats.totalRegistrations}</h2>
          <p>Total Registrations</p>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="card">
        <h3 style={{ marginBottom: '12px' }}>Upcoming Events</h3>
        {upcomingEvents.length === 0 ? (
          <p style={{ color: '#666' }}>No upcoming events yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Event Name</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Public Link</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {upcomingEvents.map((ev) => (
                  <tr key={ev._id}>
                    <td>{ev.title}</td>
                    <td>{new Date(ev.date).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge badge-${ev.status}`}>
                        {ev.status}
                      </span>
                    </td>
                    <td>
                      {ev.status === 'published' ? (
                        <Link to={`/event/${ev.slug}`} target="_blank">
                          /event/{ev.slug}
                        </Link>
                      ) : (
                        <span style={{ color: '#888' }}>Not published</span>
                      )}
                    </td>
                    <td>
                      <Link
                        to={`/manage-event/${ev._id}`}
                        className="btn btn-primary btn-sm"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Past Events */}
      <div className="card">
        <h3 style={{ marginBottom: '12px' }}>Past Events</h3>
        {pastEvents.length === 0 ? (
          <p style={{ color: '#666' }}>No past events.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Event Name</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pastEvents.map((ev) => (
                  <tr key={ev._id}>
                    <td>{ev.title}</td>
                    <td>{new Date(ev.date).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge badge-${ev.status}`}>
                        {ev.status}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/manage-event/${ev._id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Registrations */}
      <div className="card">
        <h3 style={{ marginBottom: '12px' }}>Recent Registrations</h3>
        {recentRegistrations.length === 0 ? (
          <p style={{ color: '#666' }}>No registrations yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reg ID</th>
                  <th>Participant</th>
                  <th>Email</th>
                  <th>Event</th>
                  <th>Ticket</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentRegistrations.map((reg) => (
                  <tr key={reg._id}>
                    <td>{reg.registrationId}</td>
                    <td>{reg.participantName}</td>
                    <td>{reg.participantEmail}</td>
                    <td>{reg.eventId?.title || 'Event'}</td>
                    <td>{reg.ticketCategoryId?.name || 'Ticket'}</td>
                    <td>{new Date(reg.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
