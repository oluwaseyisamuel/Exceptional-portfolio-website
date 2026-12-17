import { useEffect, useState } from 'react';
import { getEnquiries, markEnquiryRead, deleteEnquiry } from '../../lib/api.js';
import { ErrorBox } from './ui.jsx';

export default function EnquiriesManager() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = () => getEnquiries().then(setItems).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const markRead = async (id) => { await markEnquiryRead(id); load(); };
  const remove = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    await deleteEnquiry(id);
    load();
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel-head"><h3>Project enquiries</h3></div>
      <ErrorBox error={error} />
      {items.length === 0 && <p className="admin-empty">No enquiries yet. Messages sent through the contact form will appear here.</p>}
      <div className="admin-list">
        {items.map((e) => (
          <div key={e.id} className={`admin-row admin-enquiry ${e.is_read ? '' : 'unread'}`}>
            <div className="admin-row-body">
              <p className="admin-row-title">{e.name} {!e.is_read && <span className="badge-new">NEW</span>}</p>
              <p className="admin-row-sub">
                {e.email} · {e.project_type || 'General'} · {new Date(e.created_at).toLocaleString()}
              </p>
              <p className="admin-enquiry-msg">{e.message}</p>
            </div>
            <div className="admin-row-actions">
              <a className="btn btn-ghost btn-small" href={`mailto:${e.email}`}>REPLY</a>
              {!e.is_read && <button className="btn btn-ghost btn-small" onClick={() => markRead(e.id)}>MARK READ</button>}
              <button className="btn btn-danger btn-small" onClick={() => remove(e.id)}>DELETE</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
