import { getImageUrl } from '../api/axios';

function LandingPreview({ event }) {
  if (!event) return null;

  const lp = event.landingPage || {};
  const themeColor = lp.themeColor || '#2563eb';
  const fontFamily = lp.fontFamily || 'Arial, sans-serif';
  const template = lp.template || 'classic';
  const heading = lp.heading || event.title;
  const subDescription = lp.description || event.description;
  const highlights = lp.highlights || [];
  const sections = lp.sections || [];

  const bannerUrl = lp.customBanner
    ? getImageUrl(lp.customBanner)
    : getImageUrl(event.banner);
  const logoUrl = getImageUrl(event.logo);

  return (
    <div
      style={{
        fontFamily: fontFamily,
        backgroundColor: '#fff',
        border: '1px solid #ddd',
        borderRadius: '6px',
        overflow: 'hidden',
      }}
    >
      {/* Hero Section */}
      {template === 'classic' ? (
        <div>
          {bannerUrl && (
            <img
              src={bannerUrl}
              alt="Event Banner"
              style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }}
            />
          )}
          <div
            style={{
              padding: '28px 24px',
              textAlign: 'center',
              borderBottom: `4px solid ${themeColor}`,
            }}
          >
            {logoUrl && (
              <img
                src={logoUrl}
                alt="Event Logo"
                style={{
                  width: '70px',
                  height: '70px',
                  objectFit: 'cover',
                  borderRadius: '50%',
                  marginBottom: '10px',
                }}
              />
            )}
            <h1 style={{ color: themeColor, marginBottom: '10px' }}>{heading}</h1>
            <p style={{ color: '#444', maxWidth: '700px', margin: '0 auto 12px' }}>
              {subDescription}
            </p>
            <div style={{ fontSize: '14px', color: '#555' }}>
              <strong>Date:</strong>{' '}
              {event.date ? new Date(event.date).toLocaleDateString() : 'TBA'} |{' '}
              <strong>Time:</strong> {event.startTime} - {event.endTime} |{' '}
              <strong>Mode:</strong> {event.mode}
              {event.venue ? ` (${event.venue})` : ''}
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: themeColor,
            color: '#fff',
            padding: '28px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '20px',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ flex: '1 1 300px' }}>
            {logoUrl && (
              <img
                src={logoUrl}
                alt="Event Logo"
                style={{
                  width: '60px',
                  height: '60px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  marginBottom: '10px',
                  background: '#fff',
                }}
              />
            )}
            <h1 style={{ marginBottom: '10px' }}>{heading}</h1>
            <p style={{ marginBottom: '12px', opacity: 0.95 }}>{subDescription}</p>
            <div style={{ fontSize: '14px' }}>
              <span>
                {event.date ? new Date(event.date).toLocaleDateString() : 'TBA'}
              </span>{' '}
              | <span>{event.startTime} - {event.endTime}</span> |{' '}
              <span style={{ textTransform: 'capitalize' }}>{event.mode}</span>
              {event.venue ? ` - ${event.venue}` : ''}
            </div>
          </div>
          {bannerUrl && (
            <img
              src={bannerUrl}
              alt="Event Banner"
              style={{
                width: '280px',
                maxHeight: '180px',
                objectFit: 'cover',
                borderRadius: '6px',
              }}
            />
          )}
        </div>
      )}

      {/* Highlights */}
      {highlights.length > 0 && (
        <div style={{ padding: '20px 24px', backgroundColor: '#f8fafc' }}>
          <h3 style={{ color: themeColor, marginBottom: '10px' }}>
            Event Highlights
          </h3>
          <ul style={{ paddingLeft: '20px' }}>
            {highlights.map((item, idx) => (
              <li key={idx} style={{ marginBottom: '4px' }}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Dynamic Sections */}
      <div style={{ padding: '20px 24px' }}>
        {sections.length === 0 ? (
          <p style={{ color: '#777', fontStyle: 'italic' }}>
            No custom sections added yet.
          </p>
        ) : (
          sections.map((sec, index) => (
            <div
              key={sec.id || index}
              style={{
                marginBottom: '20px',
                paddingBottom: '16px',
                borderBottom: '1px solid #eee',
              }}
            >
              <h3 style={{ color: themeColor, marginBottom: '8px' }}>
                {sec.title}
              </h3>
              <p style={{ whiteSpace: 'pre-line', color: '#333' }}>
                {sec.content}
              </p>
            </div>
          ))
        )}

        {/* Organizer & Contact Info */}
        <div
          style={{
            marginTop: '10px',
            padding: '14px',
            backgroundColor: '#f8fafc',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        >
          <strong>Organizer:</strong> {event.organizerDetails || 'N/A'} <br />
          <strong>Contact:</strong> {event.contactInfo || 'N/A'}
        </div>
      </div>
    </div>
  );
}

export default LandingPreview;
