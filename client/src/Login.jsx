import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        // Save the logged-in user
        localStorage.setItem(
          "fama_user",
          JSON.stringify(data.user)
        );

        setMessage("✅ Login successful!");

        // Go to dashboard after login
        setTimeout(() => {
          navigate("/dashboard");
        }, 800);
      } else {
        setMessage(
          `❌ ${data.message || "Invalid email or password."}`
        );
      }
    } catch (error) {
      console.error("Login error:", error);

      setMessage(
        "❌ Unable to connect to the FAMA server. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-shield">🛡️</div>

          <h1>FAMA</h1>

          <p>Report. Search. Protect.</p>
        </div>

        <div className="auth-header">
          <h2>Welcome Back</h2>

          <p>Login to access your FAMA dashboard.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="auth-group">
            <label>Email Address</label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-group">
            <label>Password</label>

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          {message && (
            <p className="auth-message">
              {message}
            </p>
          )}
        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/register">
            Create Account
          </Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to FAMA Home
        </Link>
      </div>
    </div>
  );
}

export default Login;