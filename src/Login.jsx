import React, { useState } from "react";
import { supabase } from "./supabaseClient";
import "./Login.css";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function signIn() {
    setMsg("");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) setMsg(error.message);
    else onLogin();
  }

  async function signUp() {
    setMsg("");
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) setMsg(error.message);
    else setMsg("✅ Account created! You can now log in.");
  }

  async function signInWithGoogle() {
    setMsg("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/home" },
    });
    if (error) setMsg(error.message);
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <h1 className="login-title">Campus360</h1>
          <p className="login-subtitle">Sign in to continue</p>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="login-input"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
          />

          <button onClick={signIn} className="login-btn primary">
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <button onClick={signUp} className="login-btn secondary">
            Create Account
          </button>

          <div className="divider"><span>or</span></div>

          <button onClick={signInWithGoogle} className="login-btn google">
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt="Google"
              className="google-icon"
            />
            Continue with Google
          </button>

          {msg && <p className="login-msg">{msg}</p>}
        </div>

        <div className="login-side">
          <h2>🔒 Secure Campus Portal</h2>
          <p>Find360 & Fix360 — your one-stop campus management suite.</p>
        </div>
      </div>
    </div>
  );
}
