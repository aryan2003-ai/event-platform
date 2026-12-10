import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function CreateEvent() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Tech');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [mode, setMode] = useState('offline');
  const [venue, setVenue] = useState('');
  const [organizerDetails, setOrganizerDetails] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [banner, setBanner] = useState(null);
  const [logo, setLogo] = useState(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('date', date);
      formData.append('startTime', startTime);
      formData.append('endTime', endTime);
      formData.append('mode', mode);
      formData.append('venue', venue);
      formData.append('organizerDetails', organizerDetails);
      formData.append('contactInfo', contactInfo);
      if (banner) formData.append('banner', banner);
      if (logo) formData.append('logo', logo);

      const res = await api.post('/events', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigate(`/manage-event/${res.data.event._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '700px', margin: '20px auto' }}>
        <h2 style={{ marginBottom: '16px' }}>Create New Event</h2>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Name *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. TechFest 2026"
              required
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your event..."
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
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
              <label>Event Date *</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Start Time *</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>End Time *</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Mode *</label>
              <select value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="offline">Offline</option>
                <option value="online">Online</option>
              </select>
            </div>

            <div className="form-group">
              <label>Venue / Meeting Link *</label>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder={
                  mode === 'online' ? 'Zoom / Google Meet link' : 'Auditorium / City'
                }
                required
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Organizer Details *</label>
              <input
                type="text"
                value={organizerDetails}
                onChange={(e) => setOrganizerDetails(e.target.value)}
                placeholder="e.g. Computer Science Dept"
                required
              />
            </div>

            <div className="form-group">
              <label>Contact Information *</label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Email or phone number"
                required
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Event Banner</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setBanner(e.target.files[0])}
              />
            </div>

            <div className="form-group">
              <label>Event Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogo(e.target.files[0])}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Event & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateEvent;
