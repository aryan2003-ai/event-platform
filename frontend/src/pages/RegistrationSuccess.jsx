import { useLocation, Link } from 'react-router-dom';

function RegistrationSuccess() {
  const location = useLocation();
  const data = location.state;

  if (!data) {
    return (
      <div className="container">
        <div className="card">
          <h2>Registration Confirmed</h2>
          <p style={{ margin: '10px 0' }}>
            Thank you for registering!
          </p>
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div
        className="card"
        style={{ maxWidth: '550px', margin: '40px auto', textAlign: 'center' }}
      >
        <h2 style={{ color: '#16a34a', marginBottom: '12px' }}>
          Registration Successful!
        </h2>
        <p style={{ marginBottom: '16px', color: '#444' }}>
          You have successfully registered for <strong>{data.eventTitle}</strong>.
        </p>

        <div
          style={{
            backgroundColor: '#f8fafc',
            padding: '16px',
            borderRadius: '6px',
            border: '1px solid #ddd',
            textAlign: 'left',
            marginBottom: '20px',
          }}
        >
          <p style={{ marginBottom: '6px' }}>
            <strong>Registration ID:</strong> {data.registrationId}
          </p>
          <p style={{ marginBottom: '6px' }}>
            <strong>Participant:</strong> {data.participantName || 'Guest'}
          </p>
          <p style={{ marginBottom: '6px' }}>
            <strong>Email:</strong> {data.participantEmail || 'N/A'}
          </p>
          <p>
            <strong>Ticket Category:</strong> {data.ticketName} (Free)
          </p>
        </div>

        <p style={{ fontSize: '13px', color: '#666', marginBottom: '16px' }}>
          A confirmation email has been sent if email is configured.
        </p>

        <Link to="/" className="btn btn-primary">
          Done
        </Link>
      </div>
    </div>
  );
}

export default RegistrationSuccess;
