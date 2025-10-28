// src/UploadForm.jsx  — inline form only (no button / no modal)
import React, { useState, useRef, useEffect } from 'react';
import { supabase } from './supabaseClient';

export default function UploadForm({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [description, setDescription] = useState('');
  const [foundLocation, setFoundLocation] = useState('');
  const [submittedAt, setSubmittedAt] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const descRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!file) { setPreviewUrl(null); return; }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    // autofocus description when the form is mounted
    const t = setTimeout(() => descRef.current?.focus?.(), 60);
    return () => clearTimeout(t);
  }, []);

  function resetForm() {
    setFile(null);
    setPreviewUrl(null);
    setDescription('');
    setFoundLocation('');
    setSubmittedAt('');
    setMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function humanFileSize(bytes) {
    if (!bytes) return '0 B';
    const u = ['B','KB','MB','GB'];
    let i=0, b=bytes;
    while(b>=1024 && i<u.length-1){ b/=1024; i++; }
    return `${b.toFixed(b<10 && i>0 ? 1 : 0)} ${u[i]}`;
  }

  async function handleUpload() {
    setMsg(''); 
    if (!file) { setMsg('Please choose a file'); return; }
    if (file.size > 50 * 1024 * 1024) { setMsg('File too large (>50MB)'); return; }

    setLoading(true);
    try {
      const { data: ud } = await supabase.auth.getUser();
      const user = ud?.user;
      if (!user) throw new Error('Sign in required');

      const path = `${user.id}/${Date.now()}_${file.name}`;

      const { error: upErr } = await supabase
        .storage
        .from('found-images')
        .upload(path, file, { cacheControl: '3600', upsert: false });
      if (upErr) throw upErr;

      const { error: insErr } = await supabase
        .from('found')
        .insert([{
          owner: user.id,
          filename: file.name,
          path,
          bucket_id: 'found-images',
          description: description || null,
          location: foundLocation || null,
          submitted_at: submittedAt || null
        }]);
      if (insErr) throw insErr;

      setMsg('Uploaded successfully ✓');
      resetForm();
      onUploaded?.();
    } catch (err) {
      console.error(err);
      setMsg(err?.message ?? 'Upload failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="upload-card" aria-live="polite">
      <div style={{ display:'grid', gap:10 }}>
        <div>
          <input ref={fileInputRef} id="upload-file-input" type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0] ?? null)} />
        </div>

        {previewUrl && (
          <div style={{ display:'flex', gap:12, alignItems:'center' }}>
            <img src={previewUrl} alt="preview" style={{ width:120, height:80, objectFit:'cover', borderRadius:8, border:'1px solid rgba(255,255,255,0.04)' }} />
            <div>
              <div style={{ fontWeight:700 }}>{file?.name}</div>
              <div style={{ color:'var(--muted)', fontSize:13 }}>{humanFileSize(file.size)}</div>
            </div>
          </div>
        )}

        <input ref={descRef} className="input" placeholder="Short description (e.g. blue backpack)" value={description} onChange={e=>setDescription(e.target.value)} />
        <input className="input" placeholder="Where was it FOUND? (e.g. Library 2nd floor)" value={foundLocation} onChange={e=>setFoundLocation(e.target.value)} />
        <input className="input" placeholder="Where did you SUBMIT it? (e.g. Security Desk – CB)" value={submittedAt} onChange={e=>setSubmittedAt(e.target.value)} />

        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
          <button className="btn" onClick={handleUpload} disabled={loading}>{loading ? 'Uploading…' : 'Upload'}</button>
          <button className="btn ghost" onClick={resetForm}>Clear</button>
          <div style={{ color: msg.includes('success') ? '#7ad39a' : 'tomato' }}>{msg}</div>
        </div>
      </div>
    </div>
  );
}
