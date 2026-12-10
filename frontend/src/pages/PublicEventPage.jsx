import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import LandingPreview from '../components/LandingPreview';

function PublicEventPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [totalRegistered, setTotalRegistered] = useState(0);
  const [selectedTicket, setSelectedTicket] = useState('');
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPublicEvent();
  }, [slug]);

  const fetchPublicEvent = async () => {
    try {
      const res = await api.get(`/public/events/${slug}`);
      setEvent(res.data.event);
      setTickets(res.data.tickets || []);
      setTotalRegistered(res.data.totalRegistered || 0);

      // Default select first available ticket
      const available = (res.data.tickets || []).find(
        (t) => t.quantity - t.bookedCount > 0
      );
      if (available) {
        setSelectedTicket(available._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Event not found or not published.');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (label, value) => {
    setResponses((prev) => ({ ...prev, [label]: value }));
  };

  const handleCheckboxChange = (label, option, checked) => {
    const current = responses[label] || [];
    if (checked) {
      handleFieldChange(label, [...current, option]);
    } else {
      handleFieldChange(
        label,
        current.filter((item) => item !== option)
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedTicket) {
      setError('Please select a ticket category.');
      return;
    }

    // Basic client-side validation for dynamic fields
    const fields = event.formFields || [];
    for (let f of fields) {
      const val = responses[f.label];
      if (f.required) {
        if (
          val === undefined ||
          val === '' ||
          (Array.isArray(val) && val.length === 0)
        ) {
          setError(`${f.label} is required.`);
          return;
        }
      }
      if (val && f.type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(val)) {
          setError(`Please enter a valid email for ${f.label}.`);
          return;
        }
      }
      if (val && f.type === 'phone') {
        const phoneRegex = /^[0-9+\-\s]{7,15}$/;
        if (!phoneRegex.test(val)) {
          setError(`Please enter a valid phone number for ${f.label}.`);
          return;
        }
      }
    }

    try {
      setSubmitting(true);
      const res = await api.post(`/public/events/${slug}/register`, {
        ticketCategoryId: selectedTicket,
        responses,
      });

      const chosenTicket = tickets.find((t) => t._id === selectedTicket);
      navigate('/registration-success', {
        state: {
          registrationId: res.data.registration.registrationId,
          eventTitle: event.title,
          ticketName: chosenTicket?.name || 'Free Pass',
          participantName: res.data.registration.participantName,
          participantEmail: res.data.registration.participantEmail,
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container">Loading event...</div>;

  if (!event) {
    return (
      <div className="container">
        <div className="card">
          <h2>Event Unavailable</h2>
          <p style={{ marginTop: '8px', color: '#666' }}>{error}</p>
        </div>
      </div>
    );
  }

  // Check if registration is open
  const now = new Date();
  const maxRemaining = Math.max(0, (event.maxRegistrations || 0) - totalRegistered);
  const startOk =
    !event.regStartDate || new Date(event.regStartDate) <= now;
  const endOk =
    !event.regEndDate ||
    new Date(new Date(event.regEndDate).setHours(23, 59, 59, 999)) >= now;

  const isRegistrationOpen =
    event.status === 'published' && maxRemaining > 0 && startOk && endOk;

  return (
    <div className="container">
      {/* Landing Page */}
      <LandingPreview event={event} />

      {/* Registration Section */}
      <div className="card" style={{ marginTop: '24px' }}>
        <h2 style={{ marginBottom: '12px' }}>Event Registration</h2>
        <p style={{ marginBottom: '16px', fontSize: '14px', color: '#555' }}>
          Total Remaining Event Seats: <strong>{maxRemaining}</strong>
        </p>

        {!isRegistrationOpen ? (
          <div className="error-msg">
            Registrations are currently closed for this event
            {maxRemaining <= 0 ? ' (Sold Out).' : '.'}
          </div>
        ) : tickets.length === 0 ? (
          <div className="error-msg">
            No ticket categories available for this event yet.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <div className="error-msg">{error}</div>}

            {/* Ticket Category Selection */}
            <div className="form-group">
              <label>Select Ticket Category *</label>
              <select
                value={selectedTicket}
                onChange={(e) => setSelectedTicket(e.target.value)}
                required
              >
                <option value="">-- Choose a Ticket --</option>
                {tickets.map((t) => {
                  const left = Math.max(0, t.quantity - t.bookedCount);
                  return (
                    <option key={t._id} value={t._id} disabled={left === 0}>
                      {t.name} (Free) - {left > 0 ? `${left} seats left` : 'Sold Out'}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Dynamic Form Fields */}
            {(event.formFields || []).map((field) => (
              <div className="form-group" key={field.id}>
                <label>
                  {field.label} {field.required && '*'}
                </label>

                {field.type === 'textarea' ? (
                  <textarea
                    required={field.required}
                    value={responses[field.label] || ''}
                    onChange={(e) =>
                      handleFieldChange(field.label, e.target.value)
                    }
                  />
                ) : field.type === 'dropdown' ? (
                  <select
                    required={field.required}
                    value={responses[field.label] || ''}
                    onChange={(e) =>
                      handleFieldChange(field.label, e.target.value)
                    }
                  >
                    <option value="">-- Select --</option>
                    {(field.options || []).map((opt, i) => (
                      <option key={i} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'radio' ? (
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    {(field.options || []).map((opt, i) => (
                      <label
                        key={i}
                        style={{
                          fontWeight: 'normal',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <input
                          type="radio"
                          name={field.id}
                          value={opt}
                          checked={responses[field.label] === opt}
                          onChange={(e) =>
                            handleFieldChange(field.label, e.target.value)
                          }
                          required={field.required}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                ) : field.type === 'checkbox' ? (
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    {(field.options || []).map((opt, i) => (
                      <label
                        key={i}
                        style={{
                          fontWeight: 'normal',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={(responses[field.label] || []).includes(opt)}
                          onChange={(e) =>
                            handleCheckboxChange(
                              field.label,
                              opt,
                              e.target.checked
                            )
                          }
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                ) : (
                  <input
                    type={field.type === 'phone' ? 'tel' : field.type}
                    required={field.required}
                    value={responses[field.label] || ''}
                    onChange={(e) =>
                      handleFieldChange(field.label, e.target.value)
                    }
                  />
                )}
              </div>
            ))}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Complete Registration'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default PublicEventPage;
