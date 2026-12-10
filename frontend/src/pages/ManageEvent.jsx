import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import LandingPreview from '../components/LandingPreview';

const SECTION_TYPES = [
  'About the Event',
  'Event Schedule',
  'Speakers / Guests',
  'Sponsors',
  'Venue Details',
  'FAQs',
  'Contact Information',
];

function ManageEvent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('landing');
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // Basic details edit state
  const [editDetails, setEditDetails] = useState({});

  // Landing page builder state
  const [lpTemplate, setLpTemplate] = useState('classic');
  const [lpThemeColor, setLpThemeColor] = useState('#2563eb');
  const [lpFontFamily, setLpFontFamily] = useState('Arial, sans-serif');
  const [lpHeading, setLpHeading] = useState('');
  const [lpDescription, setLpDescription] = useState('');
  const [lpHighlights, setLpHighlights] = useState('');
  const [lpSections, setLpSections] = useState([]);
  const [newSectionTitle, setNewSectionTitle] = useState('About the Event');
  const [newSectionContent, setNewSectionContent] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  // Form builder state
  const [formFields, setFormFields] = useState([]);
  const [fieldLabel, setFieldLabel] = useState('');
  const [fieldType, setFieldType] = useState('text');
  const [fieldRequired, setFieldRequired] = useState(true);
  const [fieldOptions, setFieldOptions] = useState('');

  // Ticket & limits state
  const [ticketName, setTicketName] = useState('');
  const [ticketQty, setTicketQty] = useState(50);
  const [maxRegistrations, setMaxRegistrations] = useState(100);
  const [regStartDate, setRegStartDate] = useState('');
  const [regEndDate, setRegEndDate] = useState('');

  // Participants filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTicket, setFilterTicket] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [selectedParticipant, setSelectedParticipant] = useState(null);

  useEffect(() => {
    fetchEventData();
  }, [id]);

  const fetchEventData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/events/${id}`);
      const ev = res.data.event;
      setEvent(ev);
      setTickets(res.data.tickets || []);

      // Fill basic details
      setEditDetails({
        title: ev.title || '',
        description: ev.description || '',
        category: ev.category || 'Tech',
        date: ev.date ? ev.date.slice(0, 10) : '',
        startTime: ev.startTime || '',
        endTime: ev.endTime || '',
        mode: ev.mode || 'offline',
        venue: ev.venue || '',
        organizerDetails: ev.organizerDetails || '',
        contactInfo: ev.contactInfo || '',
      });

      // Fill landing page builder
      const lp = ev.landingPage || {};
      setLpTemplate(lp.template || 'classic');
      setLpThemeColor(lp.themeColor || '#2563eb');
      setLpFontFamily(lp.fontFamily || 'Arial, sans-serif');
      setLpHeading(lp.heading || ev.title || '');
      setLpDescription(lp.description || ev.description || '');
      setLpHighlights((lp.highlights || []).join(', '));
      setLpSections(lp.sections || []);

      // Fill form fields
      setFormFields(ev.formFields || []);

      // Fill limits
      setMaxRegistrations(ev.maxRegistrations || 100);
      setRegStartDate(ev.regStartDate ? ev.regStartDate.slice(0, 10) : '');
      setRegEndDate(ev.regEndDate ? ev.regEndDate.slice(0, 10) : '');

      // Load registrations
      const regRes = await api.get(`/events/${id}/registrations`);
      setRegistrations(regRes.data.registrations || []);
    } catch (err) {
      setError('Failed to load event details.');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text) => {
    setMsg(text);
    setError('');
    setTimeout(() => setMsg(''), 3000);
  };

  // 1. Save Basic Details
  const handleSaveDetails = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/events/${id}`, editDetails);
      setEvent(res.data.event);
      showMessage('Event details updated!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update details.');
    }
  };

  // 2. Landing Page Builder Functions
  const handleAddSection = () => {
    if (!newSectionContent.trim()) return;
    const newSec = {
      id: Date.now().toString(),
      title: newSectionTitle,
      content: newSectionContent,
    };
    setLpSections([...lpSections, newSec]);
    setNewSectionContent('');
  };

  const handleRemoveSection = (secId) => {
    setLpSections(lpSections.filter((s) => s.id !== secId));
  };

  const handleMoveSection = (index, direction) => {
    const updated = [...lpSections];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= updated.length) return;
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setLpSections(updated);
  };

  const handleSaveLandingPage = async () => {
    try {
      const highlightsArr = lpHighlights
        .split(',')
        .map((h) => h.trim())
        .filter((h) => h !== '');

      const payload = {
        template: lpTemplate,
        themeColor: lpThemeColor,
        fontFamily: lpFontFamily,
        heading: lpHeading,
        description: lpDescription,
        highlights: highlightsArr,
        sections: lpSections,
      };

      const res = await api.put(`/events/${id}/landing`, payload);
      setEvent(res.data.event);
      showMessage('Landing page saved!');
    } catch (err) {
      setError('Failed to save landing page.');
    }
  };

  const handleCustomBannerUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('banner', file);
    try {
      const res = await api.put(`/events/${id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setEvent(res.data.event);
      showMessage('Banner updated!');
    } catch (err) {
      setError('Failed to upload banner.');
    }
  };

  // 3. Form Builder Functions
  const handleAddField = () => {
    if (!fieldLabel.trim()) return;
    const needsOptions = ['dropdown', 'radio', 'checkbox'].includes(fieldType);
    const optionsArr = needsOptions
      ? fieldOptions
          .split(',')
          .map((o) => o.trim())
          .filter((o) => o !== '')
      : [];

    const newField = {
      id: Date.now().toString(),
      label: fieldLabel.trim(),
      type: fieldType,
      required: fieldRequired,
      options: optionsArr,
    };

    setFormFields([...formFields, newField]);
    setFieldLabel('');
    setFieldOptions('');
  };

  const handleRemoveField = (fieldId) => {
    setFormFields(formFields.filter((f) => f.id !== fieldId));
  };

  const handleSaveForm = async () => {
    try {
      const res = await api.put(`/events/${id}/form`, { formFields });
      setEvent(res.data.event);
      showMessage('Registration form saved!');
    } catch (err) {
      setError('Failed to save form fields.');
    }
  };

  // 4. Ticket & Limits Functions
  const handleAddTicket = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/events/${id}/tickets`, {
        name: ticketName,
        quantity: Number(ticketQty),
      });
      setTickets([...tickets, res.data.ticket]);
      setTicketName('');
      setTicketQty(50);
      showMessage('Ticket category added!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add ticket.');
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    try {
      await api.delete(`/events/${id}/tickets/${ticketId}`);
      setTickets(tickets.filter((t) => t._id !== ticketId));
      showMessage('Ticket deleted.');
    } catch (err) {
      setError('Failed to delete ticket.');
    }
  };

  const handleSaveLimits = async () => {
    try {
      const res = await api.put(`/events/${id}`, {
        maxRegistrations: Number(maxRegistrations),
        regStartDate: regStartDate || null,
        regEndDate: regEndDate || null,
      });
      setEvent(res.data.event);
      showMessage('Registration limits updated!');
    } catch (err) {
      setError('Failed to update limits.');
    }
  };

  // 5. Publish / Status / Delete
  const handleStatusChange = async (newStatus) => {
    try {
      const res = await api.put(`/events/${id}/status`, { status: newStatus });
      setEvent(res.data.event);
      showMessage(`Event status changed to ${newStatus}!`);
    } catch (err) {
      setError('Failed to update status.');
    }
  };

  const handleDeleteEvent = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await api.delete(`/events/${id}`);
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to delete event.');
    }
  };

  // 6. Participants Filter & CSV Export
  const filteredRegistrations = registrations.filter((r) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      (r.participantName || '').toLowerCase().includes(q) ||
      (r.participantEmail || '').toLowerCase().includes(q) ||
      (r.participantPhone || '').toLowerCase().includes(q);

    const matchesTicket =
      !filterTicket || r.ticketCategoryId?._id === filterTicket;

    const matchesDate =
      !filterDate ||
      new Date(r.createdAt).toISOString().slice(0, 10) === filterDate;

    return matchesSearch && matchesTicket && matchesDate;
  });

  const handleExportCSV = () => {
    if (filteredRegistrations.length === 0) {
      alert('No registrations to export.');
      return;
    }

    const headers = ['Registration ID', 'Name', 'Email', 'Phone', 'Ticket', 'Date'];
    const rows = filteredRegistrations.map((r) => [
      r.registrationId,
      r.participantName,
      r.participantEmail,
      r.participantPhone,
      r.ticketCategoryId?.name || '',
      new Date(r.createdAt).toLocaleString(),
    ]);

    const csvContent =
      [headers, ...rows]
        .map((row) =>
          row.map((val) => `"${String(val || '').replace(/"/g, '""')}"`).join(',')
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${event.slug || 'event'}-participants.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <div className="container">Loading event...</div>;
  if (!event) return <div className="container">Event not found.</div>;

  const publicUrl = `${window.location.origin}/event/${event.slug}`;
  const previewEventObj = {
    ...event,
    landingPage: {
      template: lpTemplate,
      themeColor: lpThemeColor,
      fontFamily: lpFontFamily,
      heading: lpHeading,
      description: lpDescription,
      highlights: lpHighlights
        .split(',')
        .map((h) => h.trim())
        .filter((h) => h !== ''),
      sections: lpSections,
    },
  };

  const totalBooked = tickets.reduce((sum, t) => sum + (t.bookedCount || 0), 0);
  const seatsRemaining = Math.max(0, (event.maxRegistrations || 0) - totalBooked);

  return (
    <div className="container">
      {/* Header */}
      <div className="card flex-between">
        <div>
          <h2>{event.title}</h2>
          <p style={{ fontSize: '14px', color: '#555' }}>
            Status:{' '}
            <span className={`badge badge-${event.status}`}>{event.status}</span>
          </p>
        </div>
        <div className="flex-gap">
          <Link to="/dashboard" className="btn btn-secondary btn-sm">
            Back to Dashboard
          </Link>
          {event.status === 'published' && (
            <Link
              to={`/event/${event.slug}`}
              target="_blank"
              className="btn btn-success btn-sm"
            >
              Open Public Page
            </Link>
          )}
        </div>
      </div>

      {msg && <div className="success-msg">{msg}</div>}
      {error && <div className="error-msg">{error}</div>}

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === 'landing' ? 'active' : ''}`}
          onClick={() => setActiveTab('landing')}
        >
          1. Landing Page Builder
        </button>
        <button
          className={`tab-btn ${activeTab === 'form' ? 'active' : ''}`}
          onClick={() => setActiveTab('form')}
        >
          2. Form Builder
        </button>
        <button
          className={`tab-btn ${activeTab === 'tickets' ? 'active' : ''}`}
          onClick={() => setActiveTab('tickets')}
        >
          3. Tickets & Limits
        </button>
        <button
          className={`tab-btn ${activeTab === 'publish' ? 'active' : ''}`}
          onClick={() => setActiveTab('publish')}
        >
          4. Publish & Link
        </button>
        <button
          className={`tab-btn ${activeTab === 'participants' ? 'active' : ''}`}
          onClick={() => setActiveTab('participants')}
        >
          5. Participants ({registrations.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
          onClick={() => setActiveTab('details')}
        >
          6. Edit Details
        </button>
      </div>

      {/* TAB 1: LANDING PAGE BUILDER */}
      {activeTab === 'landing' && (
        <div className="card">
          <div className="flex-between" style={{ marginBottom: '16px' }}>
            <h3>Landing Page Builder</h3>
            <div className="flex-gap">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowPreview(!showPreview)}
              >
                {showPreview ? 'Back to Editor' : 'Preview Page'}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSaveLandingPage}
              >
                Save Landing Page
              </button>
            </div>
          </div>

          {showPreview ? (
            <LandingPreview event={previewEventObj} />
          ) : (
            <div>
              <div className="grid-3">
                <div className="form-group">
                  <label>Template Layout</label>
                  <select
                    value={lpTemplate}
                    onChange={(e) => setLpTemplate(e.target.value)}
                  >
                    <option value="classic">Classic (Centered Banner)</option>
                    <option value="modern">Modern (Colored Hero)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Theme Color</label>
                  <input
                    type="color"
                    value={lpThemeColor}
                    onChange={(e) => setLpThemeColor(e.target.value)}
                    style={{ height: '38px' }}
                  />
                </div>

                <div className="form-group">
                  <label>Font Style</label>
                  <select
                    value={lpFontFamily}
                    onChange={(e) => setLpFontFamily(e.target.value)}
                  >
                    <option value="Arial, sans-serif">Sans-Serif (Arial)</option>
                    <option value="Georgia, serif">Serif (Georgia)</option>
                    <option value="'Courier New', monospace">
                      Monospace (Courier)
                    </option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Page Heading</label>
                <input
                  type="text"
                  value={lpHeading}
                  onChange={(e) => setLpHeading(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Hero Description</label>
                <textarea
                  value={lpDescription}
                  onChange={(e) => setLpDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Event Highlights (comma separated)</label>
                <input
                  type="text"
                  value={lpHighlights}
                  onChange={(e) => setLpHighlights(e.target.value)}
                  placeholder="Free Entry, Certificate Included, Networking Lunch"
                />
              </div>

              <div className="form-group">
                <label>Change Banner Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCustomBannerUpload}
                />
              </div>

              <hr style={{ margin: '20px 0' }} />

              <h4 style={{ marginBottom: '10px' }}>Add Page Section</h4>
              <div className="grid-2">
                <div className="form-group">
                  <label>Section Type</label>
                  <select
                    value={newSectionTitle}
                    onChange={(e) => setNewSectionTitle(e.target.value)}
                  >
                    {SECTION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Section Content</label>
                  <textarea
                    value={newSectionContent}
                    onChange={(e) => setNewSectionContent(e.target.value)}
                    placeholder="Enter schedule, speaker names, FAQs, etc..."
                  />
                </div>
              </div>
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={handleAddSection}
              >
                + Add Section
              </button>

              <h4 style={{ margin: '20px 0 10px' }}>Current Sections</h4>
              {lpSections.length === 0 ? (
                <p style={{ color: '#666' }}>No sections added yet.</p>
              ) : (
                lpSections.map((sec, index) => (
                  <div
                    key={sec.id}
                    style={{
                      border: '1px solid #ddd',
                      padding: '12px',
                      borderRadius: '4px',
                      marginBottom: '10px',
                      backgroundColor: '#f8fafc',
                    }}
                  >
                    <div className="flex-between">
                      <strong>{sec.title}</strong>
                      <div className="flex-gap">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleMoveSection(index, 'up')}
                          disabled={index === 0}
                        >
                          Up
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleMoveSection(index, 'down')}
                          disabled={index === lpSections.length - 1}
                        >
                          Down
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleRemoveSection(sec.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <p style={{ marginTop: '6px', whiteSpace: 'pre-line' }}>
                      {sec.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FORM BUILDER */}
      {activeTab === 'form' && (
        <div className="card">
          <div className="flex-between" style={{ marginBottom: '16px' }}>
            <h3>Dynamic Registration Form Builder</h3>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSaveForm}
            >
              Save Form Fields
            </button>
          </div>

          <div
            style={{
              backgroundColor: '#f8fafc',
              padding: '14px',
              borderRadius: '4px',
              marginBottom: '20px',
            }}
          >
            <h4 style={{ marginBottom: '10px' }}>Add New Field</h4>
            <div className="grid-2">
              <div className="form-group">
                <label>Field Label</label>
                <input
                  type="text"
                  value={fieldLabel}
                  onChange={(e) => setFieldLabel(e.target.value)}
                  placeholder="e.g. Full Name, College, Year of Study"
                />
              </div>

              <div className="form-group">
                <label>Field Type</label>
                <select
                  value={fieldType}
                  onChange={(e) => setFieldType(e.target.value)}
                >
                  <option value="text">Short Text</option>
                  <option value="textarea">Long Text</option>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="number">Number</option>
                  <option value="dropdown">Dropdown</option>
                  <option value="radio">Radio</option>
                  <option value="checkbox">Checkbox</option>
                  <option value="date">Date</option>
                </select>
              </div>
            </div>

            {['dropdown', 'radio', 'checkbox'].includes(fieldType) && (
              <div className="form-group">
                <label>Options (comma separated)</label>
                <input
                  type="text"
                  value={fieldOptions}
                  onChange={(e) => setFieldOptions(e.target.value)}
                  placeholder="e.g. 1st Year, 2nd Year, 3rd Year, 4th Year"
                />
              </div>
            )}

            <div className="form-group">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="checkbox"
                  checked={fieldRequired}
                  onChange={(e) => setFieldRequired(e.target.checked)}
                />
                Mandatory Field
              </label>
            </div>

            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={handleAddField}
            >
              + Add Field
            </button>
          </div>

          <h4>Configured Fields ({formFields.length})</h4>
          {formFields.length === 0 ? (
            <p style={{ color: '#666', marginTop: '8px' }}>
              No custom fields added yet. Add fields like Full Name, Email, Phone.
            </p>
          ) : (
            <div className="table-wrap" style={{ marginTop: '10px' }}>
              <table>
                <thead>
                  <tr>
                    <th>Label</th>
                    <th>Type</th>
                    <th>Required</th>
                    <th>Options</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {formFields.map((f) => (
                    <tr key={f.id}>
                      <td>{f.label}</td>
                      <td>{f.type}</td>
                      <td>{f.required ? 'Yes' : 'No'}</td>
                      <td>{(f.options || []).join(', ') || '-'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleRemoveField(f.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TICKETS & LIMITS */}
      {activeTab === 'tickets' && (
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Ticket Categories & Capacity</h3>

          <div
            style={{
              backgroundColor: '#f8fafc',
              padding: '14px',
              borderRadius: '4px',
              marginBottom: '20px',
            }}
          >
            <h4 style={{ marginBottom: '10px' }}>Event Registration Limits</h4>
            <div className="grid-3">
              <div className="form-group">
                <label>Max Total Registrations</label>
                <input
                  type="number"
                  min={1}
                  value={maxRegistrations}
                  onChange={(e) => setMaxRegistrations(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Registration Start Date</label>
                <input
                  type="date"
                  value={regStartDate}
                  onChange={(e) => setRegStartDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Registration End Date</label>
                <input
                  type="date"
                  value={regEndDate}
                  onChange={(e) => setRegEndDate(e.target.value)}
                />
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSaveLimits}
            >
              Save Limits
            </button>
          </div>

          <form onSubmit={handleAddTicket} style={{ marginBottom: '20px' }}>
            <h4 style={{ marginBottom: '10px' }}>Add Free Ticket Category</h4>
            <div className="grid-2">
              <div className="form-group">
                <label>Category Name</label>
                <input
                  type="text"
                  value={ticketName}
                  onChange={(e) => setTicketName(e.target.value)}
                  placeholder="e.g. General, Student Pass, VIP"
                  required
                />
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  min={1}
                  value={ticketQty}
                  onChange={(e) => setTicketQty(e.target.value)}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-success btn-sm">
              + Add Ticket Category
            </button>
          </form>

          <h4>Existing Ticket Categories</h4>
          {tickets.length === 0 ? (
            <p style={{ color: '#666', marginTop: '8px' }}>
              No ticket categories added yet.
            </p>
          ) : (
            <div className="table-wrap" style={{ marginTop: '10px' }}>
              <table>
                <thead>
                  <tr>
                    <th>Category Name</th>
                    <th>Total Quantity</th>
                    <th>Booked</th>
                    <th>Remaining</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((t) => (
                    <tr key={t._id}>
                      <td>{t.name}</td>
                      <td>{t.quantity}</td>
                      <td>{t.bookedCount}</td>
                      <td>{Math.max(0, t.quantity - t.bookedCount)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteTicket(t._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PUBLISH & LINK */}
      {activeTab === 'publish' && (
        <div className="card">
          <h3 style={{ marginBottom: '14px' }}>Publishing & Public Link</h3>
          <p style={{ marginBottom: '12px' }}>
            Current Status:{' '}
            <span className={`badge badge-${event.status}`}>{event.status}</span>
          </p>

          <div className="form-group">
            <label>Public Event URL</label>
            <div className="flex-gap">
              <input
                type="text"
                readOnly
                value={publicUrl}
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  navigator.clipboard.writeText(publicUrl);
                  showMessage('Public link copied!');
                }}
              >
                Copy Link
              </button>
            </div>
          </div>

          <div className="flex-gap" style={{ marginTop: '16px' }}>
            <button
              type="button"
              className="btn btn-success"
              onClick={() => handleStatusChange('published')}
            >
              Publish Event
            </button>
            <button
              type="button"
              className="btn btn-warning"
              onClick={() => handleStatusChange('draft')}
            >
              Unpublish (Draft)
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => handleStatusChange('closed')}
            >
              Close Registrations
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: PARTICIPANTS */}
      {activeTab === 'participants' && (
        <div className="card">
          <div className="flex-between" style={{ marginBottom: '16px' }}>
            <h3>Participant Management</h3>
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={handleExportCSV}
            >
              Export CSV
            </button>
          </div>

          {/* Per-event stats */}
          <div className="grid-3">
            <div className="stat-box">
              <h2>{registrations.length}</h2>
              <p>Total Registrations</p>
            </div>
            <div className="stat-box">
              <h2>{seatsRemaining}</h2>
              <p>Event Seats Remaining</p>
            </div>
            <div className="stat-box">
              <h2>{tickets.length}</h2>
              <p>Ticket Categories</p>
            </div>
          </div>

          {/* Filters */}
          <div className="grid-3" style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label>Search (Name / Email / Phone)</label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search participant..."
              />
            </div>
            <div className="form-group">
              <label>Filter by Ticket</label>
              <select
                value={filterTicket}
                onChange={(e) => setFilterTicket(e.target.value)}
              >
                <option value="">All Tickets</option>
                {tickets.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Filter by Registration Date</label>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
              />
            </div>
          </div>

          {filteredRegistrations.length === 0 ? (
            <p style={{ color: '#666' }}>No participants found.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Reg ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Ticket</th>
                    <th>Date</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRegistrations.map((r) => (
                    <tr key={r._id}>
                      <td>{r.registrationId}</td>
                      <td>{r.participantName}</td>
                      <td>{r.participantEmail}</td>
                      <td>{r.participantPhone}</td>
                      <td>{r.ticketCategoryId?.name || 'N/A'}</td>
                      <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedParticipant(r)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {selectedParticipant && (
            <div
              style={{
                marginTop: '20px',
                padding: '16px',
                border: '1px solid #2563eb',
                borderRadius: '6px',
                backgroundColor: '#f8fafc',
              }}
            >
              <div className="flex-between" style={{ marginBottom: '10px' }}>
                <h4>
                  Participant Details ({selectedParticipant.registrationId})
                </h4>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => setSelectedParticipant(null)}
                >
                  Close
                </button>
              </div>
              {Object.entries(selectedParticipant.responses || {}).map(
                ([key, val]) => (
                  <p key={key} style={{ marginBottom: '4px', fontSize: '14px' }}>
                    <strong>{key}:</strong>{' '}
                    {Array.isArray(val) ? val.join(', ') : String(val)}
                  </p>
                )
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: EDIT EVENT DETAILS */}
      {activeTab === 'details' && (
        <div className="card">
          <div className="flex-between" style={{ marginBottom: '16px' }}>
            <h3>Edit Event Details</h3>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleDeleteEvent}
            >
              Delete Event
            </button>
          </div>

          <form onSubmit={handleSaveDetails}>
            <div className="form-group">
              <label>Event Name</label>
              <input
                type="text"
                value={editDetails.title}
                onChange={(e) =>
                  setEditDetails({ ...editDetails, title: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={editDetails.description}
                onChange={(e) =>
                  setEditDetails({ ...editDetails, description: e.target.value })
                }
                required
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Category</label>
                <select
                  value={editDetails.category}
                  onChange={(e) =>
                    setEditDetails({ ...editDetails, category: e.target.value })
                  }
                >
                  <option value="Tech">Tech</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Business">Business</option>
                  <option value="Sports">Sports</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={editDetails.date}
                  onChange={(e) =>
                    setEditDetails({ ...editDetails, date: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Start Time</label>
                <input
                  type="time"
                  value={editDetails.startTime}
                  onChange={(e) =>
                    setEditDetails({ ...editDetails, startTime: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>End Time</label>
                <input
                  type="time"
                  value={editDetails.endTime}
                  onChange={(e) =>
                    setEditDetails({ ...editDetails, endTime: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Mode</label>
                <select
                  value={editDetails.mode}
                  onChange={(e) =>
                    setEditDetails({ ...editDetails, mode: e.target.value })
                  }
                >
                  <option value="offline">Offline</option>
                  <option value="online">Online</option>
                </select>
              </div>
              <div className="form-group">
                <label>Venue / Link</label>
                <input
                  type="text"
                  value={editDetails.venue}
                  onChange={(e) =>
                    setEditDetails({ ...editDetails, venue: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Organizer Details</label>
                <input
                  type="text"
                  value={editDetails.organizerDetails}
                  onChange={(e) =>
                    setEditDetails({
                      ...editDetails,
                      organizerDetails: e.target.value,
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label>Contact Info</label>
                <input
                  type="text"
                  value={editDetails.contactInfo}
                  onChange={(e) =>
                    setEditDetails({
                      ...editDetails,
                      contactInfo: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary">
              Save Changes
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default ManageEvent;
