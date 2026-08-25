import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProjectById, createJoinRequest, getProfiles, getJoinRequests } from "../services/projectMatch";
import { useAuth } from "../App";

function ProjectDetails() {
  const { id } = useParams();
  const { isLoggedIn, user } = useAuth();
  const [project, setProject] = useState(null);
  const [allProfiles, setAllProfiles] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    whyJoin: "",
  });

  useEffect(() => {
    const loadProject = async () => {
      try {
        const [projectData, profiles] = await Promise.all([
          getProjectById(id),
          getProfiles(),
        ]);

        setProject(projectData);
        setAllProfiles(profiles || []);

        if (isLoggedIn) {
          const requests = await getJoinRequests(id);
          setJoinRequests(requests || []);
        }
      } catch (loadError) {
        setError(loadError.message || "Project not found.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadProject();
    }
  }, [id, isLoggedIn]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isLoggedIn) {
      setError("Please log in before joining a project.");
      return;
    }

    setIsJoining(true);
    setError("");

    try {
      await createJoinRequest(project.id, formData.whyJoin);
      setSubmitted(true);
      const requests = await getJoinRequests(id);
      setJoinRequests(requests || []);
    } catch (joinError) {
      setError(joinError.message || "Could not send your join request.");
    } finally {
      setIsJoining(false);
    }
  };

  if (loading) {
    return (
      <main className="project-details-page">
        <div className="project-details-card">
          <h1>Loading project...</h1>
        </div>
      </main>
    );
  }

  if (!project || error) {
    return (
      <main className="project-details-page">
        <div className="project-details-card">
          <h1>Project Not Found</h1>
          <Link to="/projects">Back to Projects</Link>
        </div>
      </main>
    );
  }

  const skills = project.project_skills?.map((item) => item?.skills?.name).filter(Boolean) || [];
  const memberCount = project.project_members?.length || 0;
  const vacancies = Math.max((Number(project.max_members) || 0) - memberCount, 0);
  const currentUserId = user?.id;
  const alreadyMember = project.project_members?.some((member) => member.user_id === currentUserId || member.profiles?.id === currentUserId);
  const pendingRequest = joinRequests.some((request) => request.user_id === currentUserId && request.status === "pending");
  const isProjectFull = memberCount >= Number(project.max_members || 0);

  const recommendedTeammates = useMemo(() => {
    if (!skills.length) return [];

    const requiredSkills = new Set(skills.map((skill) => skill.toLowerCase()));

    return allProfiles
      .filter((profile) => profile.id !== currentUserId)
      .filter((profile) => !project.project_members?.some((member) => member.user_id === profile.id || member.profiles?.id === profile.id))
      .map((profile) => {
        const candidateSkills = new Set(
          (profile.user_skills || [])
            .map((item) => item?.skills?.name)
            .filter(Boolean)
            .map((skill) => skill.toLowerCase())
        );

        const matchedSkills = [...requiredSkills].filter((skill) => candidateSkills.has(skill));
        const percentage = requiredSkills.size ? Math.round((matchedSkills.length / requiredSkills.size) * 100) : 0;

        return {
          ...profile,
          matchPercentage: percentage,
          matchedSkills,
        };
      })
      .filter((profile) => profile.matchPercentage > 0)
      .sort((a, b) => b.matchPercentage - a.matchPercentage)
      .slice(0, 4);
  }, [allProfiles, currentUserId, project, skills]);

  const handleQuickJoin = async () => {
    if (!isLoggedIn || !project) return;

    setIsJoining(true);
    setError("");

    try {
      await createJoinRequest(project.id, `Interested in joining this project and contributing my skills.`);
      setSubmitted(true);
      const requests = await getJoinRequests(id);
      setJoinRequests(requests || []);
    } catch (joinError) {
      setError(joinError.message || "Could not send your join request.");
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <main className="project-details-page">
      <Link to="/projects" className="back-link">
        ← Back to Projects
      </Link>

      <div className="project-details-card">
        <p className="project-category">{project.category}</p>

        <h1>{project.title}</h1>

        <div className="project-detail-meta">
          <span className="member-badge">{memberCount} members</span>
          <span className="vacancy-badge">{vacancies} vacancies</span>
        </div>

        <p className="project-status">{project.status === "open" ? "Open for teammates" : "Closed"}</p>

        <p className="project-description">{project.description}</p>

        <div className="details-section">
          <h2>Required Skills</h2>

          <div className="skills">
            {skills.length ? (
              skills.map((skill) => <span key={`${project.id}-${skill}`}>{skill}</span>)
            ) : (
              <span>General project</span>
            )}
          </div>
        </div>

        <div className="details-section">
          <h2>Team</h2>

          <p>
            {memberCount} member{memberCount !== 1 ? "s" : ""} currently working on this project.
          </p>

          <p>
            Looking for {vacancies} more teammate{vacancies !== 1 ? "s" : ""}.
          </p>
        </div>

        {submitted ? (
          <div className="join-success-message">
            <strong>Application sent successfully!</strong>
            <p>The team will review your details and contact you soon.</p>
          </div>
        ) : (
          <form className="join-form" onSubmit={handleSubmit}>
            <h2>Join this project</h2>

            <label>
              Why do you want to join?
              <textarea
                name="whyJoin"
                value={formData.whyJoin}
                onChange={handleChange}
                placeholder="Tell the team a little about yourself and your skills..."
                rows="4"
                required
              />
            </label>

            {error && <p style={{ color: "#d32f2f", marginBottom: "12px" }}>{error}</p>}

            <button type="submit" className="join-btn" disabled={isJoining || alreadyMember || isProjectFull || pendingRequest}>
              {isJoining
                ? "Sending application..."
                : alreadyMember
                  ? "Already a Member"
                  : isProjectFull
                    ? "Project Full"
                    : pendingRequest
                      ? "Request Sent"
                      : "Join Project"}
            </button>
          </form>
        )}

        <div className="details-section">
          <h2>Recommended Teammates</h2>

          {recommendedTeammates.length ? (
            <div className="recommendation-grid">
              {recommendedTeammates.map((person) => (
                <div key={person.id} className="recommendation-card">
                  <div className="profile-circle small">{(person.full_name || person.username || "S").charAt(0).toUpperCase()}</div>
                  <h3>{person.full_name || person.username || "Student"}</h3>
                  <p className="role">{person.branch || person.college || "Student"}</p>
                  <div className="skills">
                    {(person.user_skills || []).slice(0, 3).map((item) => (
                      <span key={`${person.id}-${item?.skills?.name}`}>{item?.skills?.name}</span>
                    ))}
                  </div>
                  <p className="match-score">{person.matchPercentage}% Skill Match</p>
                  <div className="recommendation-actions">
                    <button type="button" className="secondary-btn" style={{ width: "100%" }}>
                      View Profile
                    </button>
                    <button type="button" className="primary-btn" style={{ width: "100%" }} onClick={() => handleQuickJoin(person.id)} disabled={isJoining}>
                      Invite
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No teammate suggestions yet. Add more project skills to improve matching.</p>
          )}
        </div>
      </div>
    </main>
  );
}

export default ProjectDetails;