import { useEffect, useState } from "react";
import { getOwnedProjects, getJoinRequests, updateJoinRequestStatus, getCurrentProfile } from "../services/projectMatch";
import { useAuth } from "../App";

function ProjectManagement() {
  const { isLoggedIn } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      if (!isLoggedIn) {
        setLoading(false);
        return;
      }

      try {
        const [ownedProjects, currentProfile] = await Promise.all([
          getOwnedProjects(),
          getCurrentProfile(),
        ]);

        const projectRequests = await Promise.all(
          (ownedProjects || []).map(async (project) => {
            const requests = await getJoinRequests(project.id);
            return { projectId: project.id, requests: requests || [] };
          })
        );

        const requestMap = Object.fromEntries(
          projectRequests.map((entry) => [entry.projectId, entry.requests])
        );

        const enrichedProjects = (ownedProjects || []).map((project) => ({
          ...project,
          join_requests: requestMap[project.id] || [],
        }));

        setProjects(enrichedProjects);
        setProfile(currentProfile);
      } catch (loadError) {
        setError(loadError.message || "Could not load your projects.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isLoggedIn]);

  const refreshProjects = async () => {
    if (!isLoggedIn) return;

    try {
      const ownedProjects = await getOwnedProjects();
      const requestMap = Object.fromEntries(
        await Promise.all(
          (ownedProjects || []).map(async (project) => [
            project.id,
            (await getJoinRequests(project.id)) || [],
          ])
        )
      );

      setProjects(
        (ownedProjects || []).map((project) => ({
          ...project,
          join_requests: requestMap[project.id] || [],
        }))
      );
    } catch (loadError) {
      setError(loadError.message || "Could not refresh your projects.");
    }
  };

  const handleRequestDecision = async (requestId, decision) => {
    setProcessingId(requestId);
    setError("");

    try {
      await updateJoinRequestStatus(requestId, decision);
      await refreshProjects();
    } catch (actionError) {
      setError(actionError.message || "Unable to update request status.");
    } finally {
      setProcessingId("");
    }
  };

  if (!isLoggedIn) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <h1>My Projects</h1>
          <p className="auth-subtitle">Please log in to manage your project team.</p>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="projects-page">
        <div className="page-heading">
          <p className="tagline">MANAGE • REVIEW • MATCH</p>
          <h1>Loading your projects...</h1>
        </div>
      </main>
    );
  }

  return (
    <main className="projects-page">
      <div className="page-heading">
        <p className="tagline">MANAGE • REVIEW • MATCH</p>
        <h1>My Projects</h1>
        <p>
          {profile?.full_name || "Project owner"}, review applicants and manage your team from one place.
        </p>
      </div>

      {error && <p style={{ color: "#d32f2f", marginBottom: "18px" }}>{error}</p>}

      {projects.length === 0 ? (
        <div className="project-card">
          <h2>No projects yet</h2>
          <p>Create a project to start building your team.</p>
        </div>
      ) : (
        <div className="project-grid">
          {projects.map((project) => {
            const projectSkills = project.project_skills?.map((item) => item?.skills?.name).filter(Boolean) || [];
            const members = project.project_members || [];
            const requests = project.join_requests || [];

            return (
              <div key={project.id} className="project-card">
                <div className="project-meta">
                  <span className="member-badge">{members.length} members</span>
                  <span className="vacancy-badge">{Math.max((Number(project.max_members) || 0) - members.length, 0)} vacancies</span>
                </div>

                <h2>{project.title}</h2>
                <p>{project.description}</p>

                <div className="skills">
                  {projectSkills.length ? projectSkills.map((skill) => <span key={`${project.id}-${skill}`}>{skill}</span>) : <span>General</span>}
                </div>

                <div className="details-section">
                  <h3>Current team</h3>
                  {members.length ? (
                    members.map((member) => (
                      <div key={member.id} style={{ marginBottom: "8px" }}>
                        <strong>{member?.profiles?.full_name || "Team member"}</strong>
                      </div>
                    ))
                  ) : (
                    <p>No members yet.</p>
                  )}
                </div>

                <div className="details-section">
                  <h3>Pending join requests</h3>
                  {requests.length ? (
                    requests
                      .filter((request) => request.status === "pending")
                      .map((request) => (
                        <div key={request.id} className="project-card" style={{ marginTop: "12px", padding: "14px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                            <div>
                              <strong>{request?.profiles?.full_name || "Applicant"}</strong>
                              <p style={{ margin: "6px 0" }}>{request?.profiles?.username || "username"}</p>
                            </div>
                            <span className="project-status-row">{request.status}</span>
                          </div>

                          <div className="skills" style={{ marginTop: "12px" }}>
                            {request?.profiles?.user_skills?.length ? request.profiles.user_skills.map((skillItem) => (
                              <span key={`${request.id}-${skillItem?.skills?.name}`}>{skillItem?.skills?.name}</span>
                            )) : <span>Skills not added</span>}
                          </div>

                          {request.motivation && <p style={{ color: "#666" }}>{request.motivation}</p>}

                          <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                            <button
                              type="button"
                              className="primary-btn"
                              disabled={processingId === request.id}
                              onClick={() => handleRequestDecision(request.id, "accepted")}
                              style={{ width: "100%" }}
                            >
                              {processingId === request.id ? "Processing..." : "Accept"}
                            </button>
                            <button
                              type="button"
                              className="secondary-btn"
                              disabled={processingId === request.id}
                              onClick={() => handleRequestDecision(request.id, "rejected")}
                              style={{ width: "100%" }}
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))
                  ) : (
                    <p>No pending requests.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default ProjectManagement;
