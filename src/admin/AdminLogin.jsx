
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Gem,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import "./Admin.css";

const API = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        console.error("Non-JSON API response:", responseText);

        throw new Error(
          `API returned HTML instead of JSON. Check backend URL and /api/admin/login route. Status: ${response.status}`
        );
      }

      if (!response.ok || !data.success || !data.token) {
        throw new Error(data.message || "Admin login failed.");
      }

      sessionStorage.setItem("jc_admin_token", data.token);
      sessionStorage.setItem(
        "jc_admin",
        JSON.stringify(data.admin || {})
      );

      navigate("/admin/dashboard", { replace: true });

    } catch (err) {
      console.error("Admin login error:", err);

      setError(
        err instanceof TypeError
          ? "Backend connection failed. Check your Render backend URL."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-auth-page">
      <div className="admin-auth-shell">
        <section className="admin-auth-brand">
          <Gem size={64} strokeWidth={1} />
          <span>MITHI FASHION</span>

          <h1>Elegance Meets Management.</h1>

          <p>
            Your private space to manage your fashion
            collection, orders and business.
          </p>

          <div className="admin-brand-line" />

          <small>PRIVATE ADMINISTRATION PORTAL</small>
        </section>

        <section className="admin-auth-form-panel">
          <div className="admin-auth-eyebrow">
            <ShieldCheck size={18} />
            SECURE ADMIN ACCESS
          </div>

          <h2>Welcome back.</h2>
          <p>Enter your administrator credentials.</p>

          {error && <div className="admin-error">{error}</div>}

          <form onSubmit={handleLogin}>
            <label htmlFor="admin-email">Admin Email</label>

            <div className="admin-input-wrap">
              <Mail size={19} />
              <input
                id="admin-email"
                type="email"
                placeholder="Enter admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <label htmlFor="admin-password">Password</label>

            <div className="admin-input-wrap">
              <LockKeyhole size={19} />
              <input
                id="admin-password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              className="admin-primary-btn"
              type="submit"
              disabled={loading}
            >
              {loading ? "SIGNING IN..." : "SIGN IN TO DASHBOARD"}
            </button>
          </form>

          <Link className="admin-back-link" to="/">
            ← Back to Mithi Fashion
          </Link>
        </section>
      </div>
    </main>
  );
}
