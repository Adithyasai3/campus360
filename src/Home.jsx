// src/Home.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "./supabaseClient";
import "./home.css";

export default function Home({ user }) {
  const nav = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem("campus_theme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("campus_theme", theme);
  }, [theme]);

  async function signOut() {
    await supabase.auth.signOut();
    // reload to reset state (keeps behavior you already had)
    window.location.reload();
  }

  const name = user?.user_metadata?.full_name || (user?.email || "Guest").split("@")[0];
  const email = user?.email || "guest@example.com";
  const initials = (name[0] || "G").toUpperCase();

  return (
    <div className="home-root">
      <header className="home-hero">
        <div className="hero-left">
          <div className="badge">Welcome</div>
          <h1 className="hero-title">
            <span className="hero-strong">Welcome,</span>
            <span className="hero-email" title={email}>{email}</span>
          </h1>
          <p className="hero-sub">Select a module to continue — quick access to lost & found and campus issue reporting.</p>
        </div>

        <div className="hero-right">
          <div className="profile">
            <div className="avatar" aria-hidden>{initials}</div>
            <div className="profile-info">
              <div className="profile-name">{name}</div>
              <div className="profile-mail">{email}</div>
            </div>
          </div>

          <div className="hero-actions">
            

            <button className="btn small" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </header>

      <main className="home-main">
        <div className="modules">
          <article
            className="module-card"
            onClick={() => nav("/find360")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter") nav("/find360"); }}
            aria-label="Open Find360 - Lost and Found"
          >
            <div className="flag">Find360</div>
            <h3 className="m-title">Lost & Found</h3>
            <p className="m-desc">Upload found items, include location & submission office — helps owners find things faster.</p>
            <div className="m-cta">Open Find360 →</div>
          </article>

          <article
            className="module-card alt"
            onClick={() => nav("/fix360")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter") nav("/fix360"); }}
            aria-label="Open Fix360 - Campus Issues"
          >
            <div className="flag alt-flag">Fix360</div>
            <h3 className="m-title">Campus Issues</h3>
            <p className="m-desc">Report campus problems (lighting, AC, plumbing). Track status and updates.</p>
            <div className="m-cta">Open Fix360 →</div>
          </article>
        </div>

        <section className="quick">
          <h4>Quick tips</h4>
          <ul>
            <li>Use clear short descriptions (e.g. “black earbuds”) to improve search matches.</li>
            <li>Include where the item was found and where you submitted it (security desk / admin office).</li>
          </ul>
        </section>
      </main>
    </div>
  );
}
