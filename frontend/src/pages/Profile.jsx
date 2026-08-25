import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../App";
import { getCurrentProfile, updateProfile, syncUserSkills } from "../services/projectMatch";

const emptyForm = {
  full_name: "",
  username: "",
  college: "",
  year: "",
  branch: "",
  bio: "",
  skills: "",
};

function Profile() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [formData, setFormData] = useState(emptyForm);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    const loadProfile = async () => {
      try {
        const data = await getCurrentProfile();
        const skillList = Array.isArray(data?.user_skills)
          ? data.user_skills
              .map((row) => row?.skills?.name)
              .filter(Boolean)
          : [];

        setProfile(data);
        setFormData({
          full_name: data?.full_name || "",
          username: data?.username || "",
          college: data?.college || "",
          year: data?.year || "",
          branch: data?.branch || "",
          bio: data?.bio || "",
          skills: skillList.join(", "),
        });
      } catch (error) {
        setMessage({ type: "error", text: error.message || "Could not load profile." });
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <h1>Profile</h1>
          <p className="auth-subtitle">Please log in to view and edit your profile.</p>
          <Link to="/login" className="auth-btn" style={{ display: "inline-flex" }}>
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      await updateProfile({
        full_name: formData.full_name,
        username: formData.username,
        college: formData.college,
        year: formData.year,
        branch: formData.branch,
        bio: formData.bio,
      });

      await syncUserSkills(formData.skills.split(","));
      const refreshedProfile = await getCurrentProfile();
      setProfile(refreshedProfile);
      setMessage({ type: "success", text: "Profile updated successfully." });
    } catch (error) {
      setMessage({ type: "error", text: error.message || "Could not save profile." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="profile-page">
        <div className="profile-card">
          <h1>Loading profile...</h1>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <div className="page-heading">
        <p className="tagline">PROFILE • SKILLS • GROWTH</p>
        <h1>Your Profile</h1>
      </div>

      <div className="profile-layout">
        <div className="profile-card">
          <form onSubmit={handleSubmit}>
            <label>
              Full name
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Your full name"
              />
            </label>

            <label>
              Username
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="username"
              />
            </label>

            <label>
              College
              <input
                type="text"
                name="college"
                value={formData.college}
                onChange={handleChange}
                placeholder="Your college"
              />
            </label>

            <label>
              Year
              <input
                type="text"
                name="year"
                value={formData.year}
                onChange={handleChange}
                placeholder="2nd Year"
              />
            </label>

            <label>
              Branch
              <input
                type="text"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                placeholder="CSE / ECE / etc."
              />
            </label>

            <label>
              Skills
              <input
                type="text"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="React, Python, UI/UX"
              />
            </label>

            <label>
              Bio
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows="4"
                placeholder="Write a short introduction..."
              />
            </label>

            {message.text && (
              <p
                style={{
                  color: message.type === "error" ? "#d32f2f" : "#2e7d32",
                  margin: 0,
                }}
              >
                {message.text}
              </p>
            )}

            <button type="submit" className="auth-btn" disabled={saving}>
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>

        <div className="profile-card">
          <h2>Overview</h2>
          <div className="profile-grid">
            <div className="profile-stat">
              <span className="profile-stat-label">Name</span>
              <span className="profile-stat-value">{profile?.full_name || "Not added"}</span>
            </div>
            <div className="profile-stat">
              <span className="profile-stat-label">College</span>
              <span className="profile-stat-value">{profile?.college || "Not added"}</span>
            </div>
            <div className="profile-stat">
              <span className="profile-stat-label">Year</span>
              <span className="profile-stat-value">{profile?.year || "Not added"}</span>
            </div>
            <div className="profile-stat">
              <span className="profile-stat-label">Branch</span>
              <span className="profile-stat-value">{profile?.branch || "Not added"}</span>
            </div>
          </div>
          <p style={{ marginTop: "20px", color: "#666", lineHeight: 1.6 }}>
            {profile?.bio || "Add a short bio to let teammates know more about you."}
          </p>
        </div>
      </div>
    </main>
  );
}

export default Profile;
