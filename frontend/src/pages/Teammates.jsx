import { useEffect, useMemo, useState } from "react";
import { getProfiles } from "../services/projectMatch";

function Teammates() {
  const [teammates, setTeammates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    skills: "",
    branch: "All",
    year: "All",
  });

  const getDisplayName = (person) => {
    const fullName = person?.full_name?.trim();
    const username = person?.username?.trim();

    if (fullName && !fullName.includes("@")) {
      return fullName;
    }

    if (username && !username.includes("@")) {
      return username
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
    }

    return "Student";
  };

  useEffect(() => {
    const loadProfiles = async () => {
      try {
        const data = await getProfiles();
        setTeammates(data || []);
      } catch (loadError) {
        setError(loadError.message || "Could not load teammates.");
      } finally {
        setLoading(false);
      }
    };

    loadProfiles();
  }, []);

  const filteredTeammates = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase();
    const skillTerm = filters.skills.trim().toLowerCase();

    return teammates.filter((person) => {
      const displayName = getDisplayName(person).toLowerCase();
      const skillList = (person.user_skills || []).map((item) => item?.skills?.name).filter(Boolean);
      const branchMatch = filters.branch === "All" || person.branch === filters.branch;
      const yearMatch = filters.year === "All" || person.year === filters.year;
      const searchMatch = !searchTerm || displayName.includes(searchTerm);
      const skillMatch = !skillTerm || skillList.some((skill) => skill.toLowerCase().includes(skillTerm));

      return searchMatch && skillMatch && branchMatch && yearMatch;
    });
  }, [filters, teammates]);

  const branches = ["All", ...new Set(teammates.map((person) => person.branch).filter(Boolean))];
  const years = ["All", ...new Set(teammates.map((person) => person.year).filter(Boolean))];

  return (
    <main className="teammates-page">
      <div className="page-heading">
        <p className="tagline">CONNECT • COLLABORATE • CREATE</p>

        <h1>Find Teammates</h1>

        <p>
          Connect with students who have the skills your project needs and build something great together.
        </p>
      </div>

      <div className="filter-panel">
        <input
          type="text"
          placeholder="Search by name"
          value={filters.search}
          onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
        />

        <input
          type="text"
          placeholder="Skills"
          value={filters.skills}
          onChange={(event) => setFilters((prev) => ({ ...prev, skills: event.target.value }))}
        />

        <select value={filters.branch} onChange={(event) => setFilters((prev) => ({ ...prev, branch: event.target.value }))}>
          {branches.map((branch) => (
            <option key={branch} value={branch}>{branch === "All" ? "All branches" : branch}</option>
          ))}
        </select>

        <select value={filters.year} onChange={(event) => setFilters((prev) => ({ ...prev, year: event.target.value }))}>
          {years.map((year) => (
            <option key={year} value={year}>{year === "All" ? "All years" : year}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>Loading teammates...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : filteredTeammates.length === 0 ? (
        <div className="empty-state">
          <h3>No teammates match your filters.</h3>
          <p>Try adjusting the name, branch, year, or skill filters.</p>
        </div>
      ) : (
        <div className="teammate-grid">
          {filteredTeammates.map((person) => {
            const skillList = person?.user_skills
              ?.map((item) => item?.skills?.name)
              .filter(Boolean) || [];
            const displayName = getDisplayName(person);
            const role = person?.branch || person?.college || "Student";

            return (
              <div className="teammate-card" key={person.id}>
                <div className="profile-circle">
                  {displayName.charAt(0).toUpperCase()}
                </div>

                <h2>{displayName}</h2>

                <p className="role">{role}</p>

                <div className="skills">
                  {skillList.length ? (
                    skillList.map((skill) => <span key={`${person.id}-${skill}`}>{skill}</span>)
                  ) : (
                    <span>Open to explore</span>
                  )}
                </div>

                <button type="button">View Profile</button>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Teammates;