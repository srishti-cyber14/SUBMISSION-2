import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) {
      return;
    }

    const trimmedEmail = formData.email.trim();
    const trimmedName = formData.name.trim();

    if (!trimmedName || !trimmedEmail || !formData.password) {
      setMessage({
        type: "error",
        text: "Please fill in all the required fields.",
      });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    if (!supabase) {
      setMessage({
        type: "error",
        text: "Supabase is not configured yet. Add your project URL and publishable key in the frontend .env file.",
      });
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: formData.password,
        options: {
          data: {
            full_name: trimmedName,
            name: trimmedName,
          },
        },
      });

      if (error) {
        setMessage({
          type: "error",
          text: error.message || "Signup failed. Please try again.",
        });
      } else {
        setMessage({
          type: "success",
          text: "Signup successful! Check your email to confirm your account.",
        });
        setFormData({ name: "", email: "", password: "" });
      }
    } catch (submitError) {
      setMessage({
        type: "error",
        text: submitError.message || "Something went wrong while creating your account.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>Create Account</h1>

        <p className="auth-subtitle">
          Join ProjectMatch and start building.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
            required
          />

          {message.text && (
            <p
              style={{
                marginTop: "14px",
                marginBottom: "0",
                color: message.type === "error" ? "#d32f2f" : "#2e7d32",
                fontSize: "14px",
              }}
            >
              {message.text}
            </p>
          )}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login">Login</Link>
        </p>
      </div>
    </main>
  );
}

export default Signup;