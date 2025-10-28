// src/Navbar.jsx
import React from 'react';
import { supabase } from './supabaseClient';

export default function Navbar({ user, onLogout }) {
  return (
    <div className="container nav">
      <div style={{ display:'flex', gap:12, alignItems:'center' }}>
        <div style={{ fontWeight:700, fontSize:20 }}>Campus360</div>
        <div className="small-muted">— Find & Fix campus items</div>
      </div>

      <div style={{ display:'flex', gap:12, alignItems:'center' }}>
        <div className="user-pill">{user?.email ?? 'Guest'}</div>
        <button className="btn" onClick={async ()=>{ await supabase.auth.signOut(); onLogout(); }}>Sign out</button>
      </div>
    </div>
  );
}
