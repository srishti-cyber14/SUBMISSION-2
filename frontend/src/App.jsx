import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import Projects from "./pages/Projects";
import Teammates from "./pages/Teammates";
import ProjectDetails from "./pages/ProjectDetails";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import CreateProject from "./pages/CreateProject";
import Profile from "./pages/Profile";
import ProjectManagement from "./pages/ProjectManagement";
import { supabase } from "./lib/supabase";

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}

function Home() {
  const floatingSkills = ["React", "AI/ML", "UI/UX", "Python", "Cyber", "Java"];

  return (
    <main className="hero">
      <div className="hero-content">
        <p className="tagline">BUILD • CONNECT • CREATE</p>

        <h1>
          Find the right
          <br />
          <span>people to build with.</span>
        </h1>

        <p className="description">
          ProjectMatch helps students discover meaningful projects,
          match with teammates who complement their skills, and turn ideas into real collaborative work.
        </p>

        <div className="hero-buttons">
          <Link to="/projects" className="primary-btn">
            Explore Projects
          </Link>

          <Link to="/teammates" className="secondary-btn">
            Find Teammates
          </Link>

          <Link to="/create-project" className="secondary-btn">
            Create Project
          </Link>
        </div>

        <div className="mini-stats">
          <div className="mini-stat-card">
            <strong>1.2k+</strong>
            <span>students connected</span>
          </div>
          <div className="mini-stat-card">
            <strong>350+</strong>
            <span>active projects</span>
          </div>
          <div className="mini-stat-card">
            <strong>92%</strong>
            <span>match quality</span>
          </div>
        </div>
      </div>

      <div className="hero-visual" aria-hidden="true">
        <div className="orb orb-one" />
        <div className="orb orb-two" />
        <div className="hero-node node-a">
          <span>Skills</span>
        </div>
        <div className="hero-node node-b">
          <span>Projects</span>
        </div>
        <div className="hero-node node-c">
          <span>Teams</span>
        </div>

        <div className="core-badge">ProjectMatch</div>

        <div className="floating-card card-one">
          <p>Top match</p>
          <strong>92% match</strong>
          <div className="float-tags">
            {floatingSkills.slice(0, 3).map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
        </div>

        <div className="floating-card card-two">
          <p>New ideas</p>
          <strong>12 teams</strong>
          <div className="float-tags">
            {floatingSkills.slice(3).map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

function AppShell() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    const getInitialSession = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setAuthLoading(false);
    };

    getInitialSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession);
      }
    );

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const user = session?.user ?? null;
  const isLoggedIn = Boolean(user);
  const userName = user?.user_metadata?.name || user?.email?.split("@")[0] || "User";

  const authValue = useMemo(
    () => ({
      session,
      user,
      isLoggedIn,
      userName,
      authLoading,
    }),
    [session, user, isLoggedIn, userName, authLoading]
  );

  const handleLogout = async () => {
    if (!supabase) {
      return;
    }

    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <AuthContext.Provider value={authValue}>
      <div className="app-shell">
        <nav className="navbar">
          <Link to="/" className="logo-wrap">
            <span className="brand-mark">PM</span>
            <span className="logo">ProjectMatch</span>
          </Link>

          <div className="nav-links">
            <NavLink to="/" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              Home
            </NavLink>
            <NavLink to="/projects" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              Projects
            </NavLink>
            <NavLink to="/teammates" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              Teammates
            </NavLink>
            {isLoggedIn && (
              <NavLink to="/my-projects" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
                My Projects
              </NavLink>
            )}
            {isLoggedIn && (
              <NavLink to="/profile" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
                Profile
              </NavLink>
            )}

            {authLoading ? (
              <span className="login-btn loading-btn">Loading...</span>
            ) : isLoggedIn ? (
              <>
                <span className="user-name">{userName}</span>
                <button type="button" className="login-btn" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={({ isActive }) => (isActive ? "login-btn active-login" : "login-btn")}>
                  Login
                </NavLink>
                <NavLink to="/signup" className="signup-btn">
                  Sign Up
                </NavLink>
              </>
            )}
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/teammates" element={<Teammates />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
          <Route path="/create-project" element={<CreateProject />} />
          <Route path="/my-projects" element={<ProjectManagement />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </div>
    </AuthContext.Provider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;