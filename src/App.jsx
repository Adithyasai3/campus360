// src/App.jsx
import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { supabase } from "./supabaseClient";
import Login from "./Login";
import Home from "./Home";
import Report from "./Report"; // this is your Find360 page

function Fix360() {
  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h2>Fix360 - Coming Soon ⚙️</h2>
      <p>Here you’ll be able to report campus issues and track fixes.</p>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);

  // Supabase auth listener
  useEffect(() => {
    supabase.auth.getUser().then((r) => setUser(r.data?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session?.user ?? null)
    );
    return () => listener?.subscription?.unsubscribe?.();
  }, []);

  if (!user) return <Login onLogin={() => window.location.reload()} />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home user={user} />} />
        <Route path="/find360" element={<Report user={user} />} />
        <Route path="/fix360" element={<Fix360 />} />
      </Routes>
    </BrowserRouter>
  );
}
