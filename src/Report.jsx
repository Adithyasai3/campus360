// src/Report.jsx
import React, { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import UploadForm from './UploadForm';

function formatDate(ts) { return ts ? new Date(ts).toLocaleString() : '—'; }
function useDebounce(val, ms = 250) {
  const [d, setD] = useState(val);
  useEffect(() => {
    const t = setTimeout(() => setD(val), ms);
    return () => clearTimeout(t);
  }, [val, ms]);
  return d;
}

export default function Report() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const deb = useDebounce(query, 200);

  const [locFilter, setLocFilter] = useState('All locations');
  const [locs, setLocs] = useState([]);
  const [suggest, setSuggest] = useState([]);

  // NEW: toggle upload form visibility
  const [showUpload, setShowUpload] = useState(false);

  // fetch rows + signed urls + suggestions/locations
  async function fetchFound() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('found')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const rows = await Promise.all((data || []).map(async (r) => {
        if (!r.path) return { ...r, url: null };
        const { data: urlData } = await supabase.storage
          .from('found-images')
          .createSignedUrl(r.path, 3600)
          .catch(() => ({}));
        return { ...r, url: urlData?.signedUrl ?? null };
      }));

      setItems(rows);

      // unique found locations for dropdown
      const uniq = Array.from(new Set(rows.map(r => (r.location || '').trim()).filter(Boolean)));
      setLocs(uniq);

      // suggestions from description, filename, location, submitted_at
      const s = new Set();
      rows.forEach(r => {
        if (r.description) r.description.split(/\s+/).forEach(w => w.length > 1 && s.add(w.toLowerCase()));
        if (r.filename) s.add(r.filename.replace(/\.[^.]+$/, '').toLowerCase());
        if (r.location) r.location.split(/[,/]/).forEach(w => { const t = w.trim(); if (t) s.add(t.toLowerCase()); });
        if (r.submitted_at) r.submitted_at.split(/[,/]/).forEach(w => { const t = w.trim(); if (t) s.add(t.toLowerCase()); });
      });
      setSuggest(Array.from(s).slice(0, 200));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFound();
    const ch = supabase
      .channel('public:found')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'found' }, () => fetchFound())
      .subscribe();
    return () => supabase.removeChannel(ch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // filtering logic
  const filtered = items.filter(it => {
    if (locFilter !== 'All locations' && (it.location || '').toLowerCase() !== locFilter.toLowerCase()) return false;
    if (deb) {
      const q = deb.toLowerCase();
      return (it.description || '').toLowerCase().includes(q)
        || (it.filename || '').toLowerCase().includes(q)
        || (it.location || '').toLowerCase().includes(q)
        || (it.submitted_at || '').toLowerCase().includes(q);
    }
    return true;
  });

  const suggestionMatches = query.trim()
    ? suggest.filter(s => s.startsWith(query.trim().toLowerCase())).slice(0, 6)
    : [];

  // Called after successful upload to refresh list and hide form (optional)
  function handleAfterUpload() {
    fetchFound();
    setShowUpload(false); // close form after upload
  }

  return (
    <div className = "cont">
    <div className="container">
      {/* HERO */}
      <div className="hero" role="banner">
        <div>
          <h1 className="title">Find360 — Lost &amp; Found</h1>
          <div className="subtitle">Post found items, search lost items, and quickly locate where they were submitted.</div>
        </div>

        <div className="actions" aria-hidden>
          {/* Small Add button — opens the upload form */}
          <button
            className="btn"
            onClick={() => setShowUpload(s => !s)}
            aria-expanded={showUpload}
            aria-controls="upload-form-container"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            {showUpload ? 'Close form' : 'Add found item'}
          </button>
        </div>
      </div>

      {/* top area: upload form appears only if showUpload===true */}
      <div style={{ marginBottom: 12 }}>
        {showUpload && (
          <div id="upload-form-container">
            <UploadForm onUploaded={handleAfterUpload} />
          </div>
        )}
      </div>

      {/* controls (search + filter) */}
      <div style={{ marginBottom: 12 }}>
        <div className="controls" style={{ marginBottom: 0 }}>
          <div className="search" style={{ flex: 1 }}>
            <input
              id="find-search-input"
              className="input"
              placeholder="Search descriptions, locations or names (e.g. 'buds', 'cb')"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            {suggestionMatches.length > 0 && (
              <div className="suggestions" role="listbox" aria-label="Suggestions">
                {suggestionMatches.map(s => (
                  <div key={s} style={{ padding: '8px 10px', cursor: 'pointer' }} onClick={() => setQuery(s)}>
                    {s}
                  </div>
                ))}
              </div>
            )}
          </div>

          <select className="select" value={locFilter} onChange={e => setLocFilter(e.target.value)}>
            <option>All locations</option>
            {locs.map(l => <option key={l}>{l}</option>)}
          </select>

          <button className="btn ghost" onClick={() => { setQuery(''); setLocFilter('All locations'); }}>
            Reset
          </button>
        </div>
      </div>

      {/* results grid */}
      {loading ? <div style={{ padding: 20 }}>Loading…</div> : (
        filtered.length === 0 ? <div style={{ color: 'var(--muted)' }}>No items found</div> : (
          <div className="grid">
            {filtered.map(it => (
              <article key={it.id} className="card" aria-labelledby={`t-${it.id}`}>
                <div className="card-media">{it.url && <img src={it.url} alt={it.description || it.filename} />}</div>

                <div className="card-body">
                  <div id={`t-${it.id}`} className="title">{it.description?.trim() || 'Unnamed item'}</div>

                  <div className="chips">
                    {it.location && <div className="chip">📍 Found at: {it.location}</div>}
                    {it.submitted_at && <div className="chip">🛡️ Submitted to: {it.submitted_at}</div>}
                  </div>

                  <div className="note">
                    This item was submitted to <strong>{it.submitted_at || 'the mentioned office'}</strong>.
                  </div>

                  <div className="meta">Submitted on: {formatDate(it.created_at)}</div>
                </div>
              </article>
            ))}
          </div>
        )
      )}
    </div>
    </div>
  );
}
