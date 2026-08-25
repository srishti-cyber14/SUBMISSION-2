import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createProject } from "../services/projectMatch";
import { useAuth } from "../App";

const defaultForm = {
  title: "",
  description: "",
  category: "Web Development",
  max_members: 5,
  requiredSkills: "",
};

function CreateProject() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [formData, setFormData] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  if (!isLoggedIn) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <h1>Create a Project</h1>
          <p className="auth-subtitle">
            Please log in to create a project.
          </p>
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
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await createProject({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        max_members: Number(formData.max_members),
        requiredSkills: formData.requiredSkills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });

      setMessage({
        type: "success",
        text: "Project created successfully!",
      });
      setFormData(defaultForm);
      setTimeout(() => navigate("/projects"), 700);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Could not create project.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <h1>Create Project</h1>
        <p className="auth-subtitle">Start a new team and invite collaborators.</p>

        <form onSubmit={handleSubmit}>
          <label>Project Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter project title"
            required
          />

          <label>Category</label>
          <select name="category" value={formData.category} onChange={handleChange}>
            <option>Web Development</option>
            <option>Artificial Intelligence</option>
            <option>Cyber Security</option>
            <option>Data Science</option>
            <option>Mobile Development</option>
            <option>UI/UX</option>
          </select>

          <label>Maximum Members</label>
          <input
            type="number"
            name="max_members"
            min="2"
            max="12"
            value={formData.max_members}
            onChange={handleChange}
            required
          />

          <label>Required Skills</label>
          <input
            type="text"
            name="requiredSkills"
            value={formData.requiredSkills}
            onChange={handleChange}
            placeholder="React, Python, UI/UX"
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="5"
            placeholder="Describe your project idea and what kind of teammates you need..."
            required
          />

          {message.text && (
            <p
              style={{
                marginTop: "12px",
                marginBottom: "0",
                color: message.type === "error" ? "#d32f2f" : "#2e7d32",
                fontSize: "14px",
              }}
            >
              {message.text}
            </p>
          )}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Creating project..." : "Create Project"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default CreateProject;
