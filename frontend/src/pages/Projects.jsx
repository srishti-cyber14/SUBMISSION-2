import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getProjects } from "../services/projectMatch";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    category: "All",
    skills: "",
    status: "All",
  });

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const data = await getProjects();
        setProjects(data || []);
      } catch (loadError) {
        setError(loadError.message || "Could not load projects.");
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, []);

  const getSkillNames = (project) =>
    project?.project_skills?.map((item) => item?.skills?.name).filter(Boolean) || [];

  const getMemberCount = (project) => project?.project_members?.length || 0;
  const getVacancies = (project) =>
    Math.max((Number(project?.max_members) || 0) - getMemberCount(project), 0);

  const filteredProjects = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase();
    const skillTerm = filters.skills.trim().toLowerCase();

    return projects.filter((project) => {
      const titleMatch = !searchTerm || project.title?.toLowerCase().includes(searchTerm);
      const categoryMatch = filters.category === "All" || project.category === filters.category;
      const skillMatch = !skillTerm || getSkillNames(project).some((skill) => skill.toLowerCase().includes(skillTerm));
      const statusMatch = filters.status === "All" || project.status === filters.status;

      return titleMatch && categoryMatch && skillMatch && statusMatch;
    });
  }, [filters, projects]);

  const categories = ["All", ...new Set(projects.map((project) => project.category).filter(Boolean))];

  return (
    <main className="projects-page">
      <div className="page-heading">
        <p className="tagline">DISCOVER • COLLABORATE • BUILD</p>

        <h1>Find a Project</h1>

        <p>
          Discover projects that match your skills and interests.
          Find something you love and start building with a team.
        </p>
      </div>

      <div className="filter-panel">
        <input
          type="text"
          placeholder="Search by project title"
          value={filters.search}
          onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
        />

        <select value={filters.category} onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value }))}>
          {categories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Skills"
          value={filters.skills}
          onChange={(event) => setFilters((prev) => ({ ...prev, skills: event.target.value }))}
        />

        <select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}>
          <option value="All">All statuses</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {loading ? (
        <p>Loading projects...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : filteredProjects.length === 0 ? (
        <div className="empty-state">
          <h3>No projects match your filters.</h3>
          <p>Try changing the title, category, or skill search.</p>
        </div>
      ) : (
        <div className="project-grid">
          {filteredProjects.map((project) => {
            const skills = getSkillNames(project);
            const memberCount = getMemberCount(project);
            const vacancies = getVacancies(project);

            return (
              <div className="project-card" key={project.id}>
                <div className="project-meta">
                  <span className="member-badge">{memberCount} members</span>
                  <span className="vacancy-badge">{vacancies} vacancies</span>
                </div>

                <h2>{project.title}</h2>

                <p>{project.description}</p>

                <div className="skills">
                  {skills.length ? (
                    skills.map((skill) => <span key={`${project.id}-${skill}`}>{skill}</span>)
                  ) : (
                    <span>General</span>
                  )}
                </div>

                <div className="project-status-row">{project.status === "open" ? "Open for teammates" : "Closed"}</div>

                <Link to={`/projects/${project.id}`} className="view-project-btn">
                  View Project
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Projects;