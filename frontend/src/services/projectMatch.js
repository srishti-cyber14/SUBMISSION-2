import { supabase } from "../lib/supabase";

const demoProfiles = [
  {
    id: "demo-user-1",
    full_name: "Srishti Sharma",
    username: "srishti",
    college: "SRM Institute of Science & Technology",
    year: "2nd Year",
    branch: "CSE",
    bio: "I enjoy building product experiences and turning ideas into polished interfaces.",
    user_skills: [
      { skills: { id: "skill-1", name: "React" } },
      { skills: { id: "skill-2", name: "JavaScript" } },
      { skills: { id: "skill-3", name: "UI/UX" } },
    ],
  },
  {
    id: "demo-user-2",
    full_name: "Karunakaran R",
    username: "karu",
    college: "SRMIST",
    year: "3rd Year",
    branch: "AI & ML",
    bio: "I like solving real-world problems with data, ML, and thoughtful product design.",
    user_skills: [
      { skills: { id: "skill-4", name: "Python" } },
      { skills: { id: "skill-5", name: "Machine Learning" } },
      { skills: { id: "skill-6", name: "AI" } },
    ],
  },
  {
    id: "demo-user-3",
    full_name: "Murthy Nair",
    username: "murthy",
    college: "SRMIST",
    year: "2nd Year",
    branch: "Cyber Security",
    bio: "Interested in secure systems, ethical hacking, and resilient architecture.",
    user_skills: [
      { skills: { id: "skill-7", name: "Cyber Security" } },
      { skills: { id: "skill-8", name: "Networking" } },
      { skills: { id: "skill-9", name: "Python" } },
    ],
  },
  {
    id: "demo-user-4",
    full_name: "Aarav Menon",
    username: "aarav",
    college: "SRMIST",
    year: "3rd Year",
    branch: "Data Science",
    bio: "I build useful data products and enjoy making complex information easy to understand.",
    user_skills: [
      { skills: { id: "skill-10", name: "SQL" } },
      { skills: { id: "skill-11", name: "Data Science" } },
      { skills: { id: "skill-12", name: "Python" } },
    ],
  },
  {
    id: "demo-user-5",
    full_name: "Diya Krishnan",
    username: "diya",
    college: "SRMIST",
    year: "2nd Year",
    branch: "ECE",
    bio: "Interested in connected devices, mobile apps, and thoughtful user experiences.",
    user_skills: [
      { skills: { id: "skill-13", name: "Flutter" } },
      { skills: { id: "skill-14", name: "IoT" } },
      { skills: { id: "skill-15", name: "UI/UX" } },
    ],
  },
  {
    id: "demo-user-6",
    full_name: "Rohan Iyer",
    username: "rohan",
    college: "SRMIST",
    year: "4th Year",
    branch: "CSE",
    bio: "Full-stack developer focused on reliable APIs, cloud systems, and team collaboration.",
    user_skills: [
      { skills: { id: "skill-16", name: "Node.js" } },
      { skills: { id: "skill-17", name: "PostgreSQL" } },
      { skills: { id: "skill-18", name: "Cloud" } },
    ],
  },
];

const demoProjects = [
  {
    id: "ai-study-assistant",
    title: "AI Study Assistant",
    description:
      "An AI-powered study platform that helps students organize notes and learn more effectively.",
    category: "Artificial Intelligence",
    status: "open",
    max_members: 6,
    project_members: [{ id: "member-1", user_id: "demo-user-1" }, { id: "member-2", user_id: "demo-user-2" }],
    project_skills: [
      { skills: { id: "skill-1", name: "React" } },
      { skills: { id: "skill-2", name: "Python" } },
      { skills: { id: "skill-3", name: "AI" } },
    ],
    profiles: { id: "demo-user-1", full_name: "Srishti Sharma", username: "srishti" },
  },
  {
    id: "campus-event-app",
    title: "Campus Event App",
    description:
      "A platform where students can discover campus events and register for activities.",
    category: "Web Development",
    status: "open",
    max_members: 5,
    project_members: [{ id: "member-3", user_id: "demo-user-3" }],
    project_skills: [
      { skills: { id: "skill-4", name: "React" } },
      { skills: { id: "skill-5", name: "Node.js" } },
      { skills: { id: "skill-6", name: "Database" } },
    ],
    profiles: { id: "demo-user-2", full_name: "Karunakaran R", username: "karu" },
  },
  {
    id: "cyber-security-dashboard",
    title: "Cyber Security Dashboard",
    description:
      "A security dashboard that helps monitor network activity and visualize alerts.",
    category: "Cyber Security",
    status: "open",
    max_members: 6,
    project_members: [
      { id: "member-4", user_id: "demo-user-1" },
      { id: "member-5", user_id: "demo-user-2" },
      { id: "member-6", user_id: "demo-user-3" },
    ],
    project_skills: [
      { skills: { id: "skill-7", name: "Cyber Security" } },
      { skills: { id: "skill-8", name: "Python" } },
      { skills: { id: "skill-9", name: "Networking" } },
    ],
    profiles: { id: "demo-user-3", full_name: "Murthy Nair", username: "murthy" },
  },
  {
    id: "smart-campus-navigator",
    title: "Smart Campus Navigator",
    description: "A mobile-first campus guide that helps students find rooms, events, and services.",
    category: "Mobile Development",
    status: "open",
    max_members: 7,
    project_members: [{ id: "member-7", user_id: "demo-user-5" }],
    project_skills: [
      { skills: { id: "skill-13", name: "Flutter" } },
      { skills: { id: "skill-14", name: "IoT" } },
      { skills: { id: "skill-15", name: "UI/UX" } },
    ],
    profiles: { id: "demo-user-5", full_name: "Diya Krishnan", username: "diya" },
  },
  {
    id: "student-budget-planner",
    title: "Student Budget Planner",
    description: "A simple dashboard for tracking student expenses, saving goals, and shared costs.",
    category: "Data Science",
    status: "open",
    max_members: 5,
    project_members: [{ id: "member-8", user_id: "demo-user-4" }],
    project_skills: [
      { skills: { id: "skill-10", name: "SQL" } },
      { skills: { id: "skill-11", name: "Data Science" } },
      { skills: { id: "skill-12", name: "Python" } },
    ],
    profiles: { id: "demo-user-4", full_name: "Aarav Menon", username: "aarav" },
  },
  {
    id: "volunteer-connect",
    title: "Volunteer Connect",
    description: "A platform that matches students with local volunteering opportunities and causes.",
    category: "Web Development",
    status: "open",
    max_members: 8,
    project_members: [{ id: "member-9", user_id: "demo-user-6" }],
    project_skills: [
      { skills: { id: "skill-16", name: "Node.js" } },
      { skills: { id: "skill-17", name: "PostgreSQL" } },
      { skills: { id: "skill-18", name: "Cloud" } },
    ],
    profiles: { id: "demo-user-6", full_name: "Rohan Iyer", username: "rohan" },
  },
];

const requireSupabase = () => {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY."
    );
  }
};

const getAuthenticatedUser = async () => {
  requireSupabase();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    if (error.code === "42501" || error.message?.toLowerCase().includes("permission denied")) {
      throw new Error(
        "Supabase blocked access to projects. In the Supabase SQL Editor, enable RLS and add a SELECT policy on public.projects for the anon and authenticated roles."
      );
    }

    throw error;
  }

  if (!user) {
    throw new Error("User is not authenticated.");
  }

  return user;
};

const normalizeSkillNames = (skills = []) => {
  return [...new Set(
    skills
      .map((skill) => String(skill).trim())
      .filter(Boolean)
      .map((skill) => skill.toLowerCase())
  )];
};

export const getSkills = async () => {
  requireSupabase();

  const { data, error } = await supabase
    .from("skills")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw error;
  }

  return data?.length ? data : demoProfiles;
};

export const syncUserSkills = async (skills = []) => {
  const user = await getAuthenticatedUser();
  const normalizedSkills = normalizeSkillNames(skills);

  if (!normalizedSkills.length) {
    const { error: deleteError } = await supabase
      .from("user_skills")
      .delete()
      .eq("user_id", user.id);

    if (deleteError) {
      throw deleteError;
    }

    return [];
  }

  const { data: existingSkills, error: existingError } = await supabase
    .from("skills")
    .select("id, name")
    .in(
      "name",
      normalizedSkills.map((skill) => skill)
    );

  if (existingError) {
    throw existingError;
  }

  const existingMap = new Map((existingSkills || []).map((skill) => [skill.name.toLowerCase(), skill.id]));
  const skillRows = normalizedSkills.map((skillName) => ({
    name: skillName,
  }));

  const { data: insertedSkills, error: insertSkillsError } = await supabase
    .from("skills")
    .upsert(skillRows, { onConflict: "name", ignoreDuplicates: false })
    .select("id, name");

  if (insertSkillsError) {
    throw insertSkillsError;
  }

  const allSkillRows = [...(insertedSkills || []), ...((existingSkills || []).filter((skill) => !insertedSkills?.some((newSkill) => newSkill.id === skill.id)) || [])];
  const skillIdMap = new Map(allSkillRows.map((skill) => [skill.name.toLowerCase(), skill.id]));

  const { error: deleteError } = await supabase
    .from("user_skills")
    .delete()
    .eq("user_id", user.id);

  if (deleteError) {
    throw deleteError;
  }

  const userSkillRows = normalizedSkills.map((skillName) => ({
    user_id: user.id,
    skill_id: skillIdMap.get(skillName),
  }));

  if (!userSkillRows.length) {
    return [];
  }

  const { data, error } = await supabase
    .from("user_skills")
    .insert(userSkillRows)
    .select();

  if (error) {
    if (error.code === "PGRST116" || error.code === "42501" || error.message?.toLowerCase().includes("permission denied")) {
      return demoProjects.find((project) => project.id === projectId) || null;
    }

    throw error;
  }

  return data || demoProjects.find((project) => project.id === projectId) || null;
};

export const getCurrentProfile = async () => {
  if (!supabase) {
    return demoProfiles[0];
  }

  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("profiles")
    .select(`*, user_skills (skill_id, skills:skill_id (id, name))`)
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
};

export const updateProfile = async (updates) => {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const getProfiles = async () => {
  if (!supabase) {
    return demoProfiles;
  }

  requireSupabase();

  const { data, error } = await supabase
    .from("profiles")
    .select(`*, user_skills (skill_id, skills:skill_id (id, name))`)
    .order("full_name", { ascending: true });

  if (error) {
    throw error;
  }

  return data;
};

export const getProjects = async () => {
  if (!supabase) {
    return demoProjects;
  }

  requireSupabase();

  const { data, error } = await supabase
    .from("projects")
    .select(
      `
        *,
        profiles:owner_id (id, full_name, username, avatar_url),
        project_skills (skill_id, skills:skill_id (id, name)),
        project_members (id, user_id)
      `
    )
    .order("created_at", { ascending: false });

  if (error) {
    if (error.code === "42501" || error.message?.toLowerCase().includes("permission denied")) {
      return demoProjects;
    }

    throw error;
  }

  return data?.length ? data : demoProjects;
};

export const getOwnedProjects = async () => {
  if (!supabase) {
    return demoProjects;
  }

  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("projects")
    .select(
      `
        *,
        profiles:owner_id (id, full_name, username, avatar_url),
        project_skills (skill_id, skills:skill_id (id, name)),
        project_members (id, user_id, role, profiles:user_id (id, full_name, username, avatar_url))
      `
    )
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};

export const getProjectById = async (projectId) => {
  if (!supabase) {
    return demoProjects.find((project) => project.id === projectId) || null;
  }

  requireSupabase();

  const { data, error } = await supabase
    .from("projects")
    .select(
      `
        *,
        profiles:owner_id (id, full_name, username, avatar_url),
        project_skills (skill_id, skills:skill_id (id, name)),
        project_members (id, user_id, role, joined_at, profiles:user_id (id, full_name, username, avatar_url))
      `
    )
    .eq("id", projectId)
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const createProject = async (projectInput) => {
  const user = await getAuthenticatedUser();

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .insert([
      {
        owner_id: user.id,
        title: projectInput.title,
        description: projectInput.description,
        category: projectInput.category,
        status: projectInput.status || "open",
        max_members: Number(projectInput.max_members) || 5,
      },
    ])
    .select()
    .single();

  if (projectError) {
    throw projectError;
  }

  const skillNames = normalizeSkillNames(projectInput.requiredSkills || []);

  if (skillNames.length) {
    const { data: existingSkills, error: existingError } = await supabase
      .from("skills")
      .select("id, name")
      .in("name", skillNames.map((name) => name));

    if (existingError) {
      throw existingError;
    }

    const skillLookup = new Map((existingSkills || []).map((skill) => [skill.name.toLowerCase(), skill.id]));

    const toInsert = skillNames.filter((name) => !skillLookup.has(name)).map((name) => ({ name }));

    let insertedSkills = [];
    if (toInsert.length) {
      const { data: newSkills, error: insertError } = await supabase
        .from("skills")
        .upsert(toInsert, { onConflict: "name", ignoreDuplicates: false })
        .select("id, name");

      if (insertError) {
        throw insertError;
      }
      insertedSkills = newSkills || [];
    }

    const finalSkills = [...(existingSkills || []), ...insertedSkills];
    const relationRows = finalSkills
      .filter((skill) => skillNames.includes(skill.name.toLowerCase()))
      .map((skill) => ({
        project_id: project.id,
        skill_id: skill.id,
      }));

    if (relationRows.length) {
      const { error: relationError } = await supabase
        .from("project_skills")
        .insert(relationRows);

      if (relationError) {
        throw relationError;
      }
    }
  }

  return project;
};

export const updateProject = async (projectId, updates) => {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("projects")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const deleteProject = async (projectId) => {
  const user = await getAuthenticatedUser();

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("owner_id", user.id);

  if (error) {
    throw error;
  }
};

export const getProjectMembers = async (projectId) => {
  requireSupabase();

  const { data, error } = await supabase
    .from("project_members")
    .select(
      `
        *,
        profiles:user_id (id, full_name, username, avatar_url)
      `
    )
    .eq("project_id", projectId)
    .order("joined_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data;
};

export const createJoinRequest = async (projectId, motivation = "") => {
  if (!supabase) {
    return {
      id: `demo-join-${projectId}`,
      project_id: projectId,
      status: "pending",
      motivation,
      message: "Demo mode: Supabase is not configured yet.",
    };
  }

  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("join_requests")
    .insert([
      {
        project_id: projectId,
        user_id: user.id,
        status: "pending",
        motivation: motivation || null,
      },
    ])
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const getJoinRequests = async (projectId) => {
  if (!supabase) {
    return [];
  }
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("join_requests")
    .select(
      `
        *,
        profiles:user_id (id, full_name, username, avatar_url),
        projects:project_id (id, owner_id, title)
      `
    )
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data.filter((request) => {
    return request.projects?.owner_id === user.id || request.user_id === user.id;
  });
};

export const updateJoinRequestStatus = async (requestId, status) => {
  const user = await getAuthenticatedUser();

  const { data: request, error: requestError } = await supabase
    .from("join_requests")
    .select("*, projects:project_id (id, owner_id)")
    .eq("id", requestId)
    .single();

  if (requestError) {
    throw requestError;
  }

  if (!request || request.projects?.owner_id !== user.id) {
    throw new Error("You are not allowed to update this join request.");
  }

  if (!["accepted", "rejected"].includes(status)) {
    throw new Error("Status must be accepted or rejected.");
  }

  const { data, error } = await supabase
    .from("join_requests")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  if (status === "accepted") {
    const { error: memberError } = await supabase
      .from("project_members")
      .upsert(
        {
          project_id: request.project_id,
          user_id: request.user_id,
          role: "member",
          joined_at: new Date().toISOString(),
        },
        { onConflict: "project_id,user_id" }
      );

    if (memberError) {
      throw memberError;
    }
  }

  return data;
};
