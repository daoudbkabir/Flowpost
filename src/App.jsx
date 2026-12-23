import { useEffect, useState } from "react";
import { validateWorkspaceBackup } from "./lib/workspace-data.js";
import { createCloudWorkspace, loadCloudWorkspace, saveCloudWorkspace, rotateCloudWorkspaceToken } from "./lib/cloud-workspace.js";

const platforms = [
  "Facebook",
  "Instagram",
  "YouTube",
  "TikTok",
  "Bilibili",
  "Snapchat",
  "X",
  "Others",
];

const features = [
  {
    number: "01",
    title: "Trend Discovery",
    text: "Spot trends, niches, and content opportunities worth exploring before you create.",
  },
  {
    number: "02",
    title: "Ideas & Research",
    text: "Turn research and opportunities into stronger content ideas with a clear place to develop them.",
  },
  {
    number: "03",
    title: "Content Creation",
    text: "Organize scripts, assets, and platform-ready content around one core idea.",
  },
  {
    number: "04",
    title: "Repurposing",
    text: "Adapt one core piece of content into versions that fit different platforms and formats.",
  },
  {
    number: "05",
    title: "Multi-platform Publishing",
    text: "Prepare and distribute content across your channels while keeping the original context connected.",
  },
  {
    number: "06",
    title: "Analytics & Learning",
    text: "Learn from content performance and use those signals to decide what to create next.",
  },
];

const workflowSteps = [
  {
    number: "01",
    title: "Discover",
    text: "Find trends, niches, and content opportunities worth exploring.",
  },
  {
    number: "02",
    title: "Develop",
    text: "Turn research and opportunities into clear, stronger content ideas.",
  },
  {
    number: "03",
    title: "Create",
    text: "Build scripts, assets, and platform-ready content around your idea.",
  },
  {
    number: "04",
    title: "Publish",
    text: "Adapt and prepare content for distribution across your platforms.",
  },
  {
    number: "05",
    title: "Learn",
    text: "Review performance signals and use them to decide what to create next.",
  },
];

const dashboardStats = [
  ["Ideas", "24"],
  ["In Progress", "8"],
  ["Ready", "12"],
  ["Scheduled", "16"],
  ["Published", "48"],
];

const trends = [
  "AI Agents",
  "AI Video",
  "Creator Economy",
];

const discoverOpportunities = [
  {
    category: "AI",
    title: "AI Agents for everyday workflows",
    description:
      "Explore practical ways creators can use AI agents for research, planning, and repetitive productivity tasks.",
    platforms: ["YouTube", "LinkedIn", "X"],
    signal: "High interest",
  },
  {
    category: "VIDEO",
    title: "AI video creation workflows",
    description:
      "Explore how creators are combining AI tools to move from an idea to a short-form video faster.",
    platforms: ["TikTok", "Instagram", "YouTube"],
    signal: "Rising",
  },
  {
    category: "CREATOR",
    title: "The creator economy playbook",
    description:
      "Break down practical systems creators can use to turn content consistency into a sustainable workflow.",
    platforms: ["Instagram", "LinkedIn", "YouTube"],
    signal: "Growing",
  },
  {
    category: "PRODUCTIVITY",
    title: "One idea, multiple content formats",
    description:
      "Show how one research-backed idea can become a reel, carousel, short, thread, and long-form piece.",
    platforms: ["Instagram", "TikTok", "X", "YouTube"],
    signal: "Strong",
  },
];

const faqs = [
  {
    question: "What is FlowPost?",
    answer:
      "FlowPost is being developed as a creator workflow platform that connects the full content journey: Discover → Develop → Create → Publish → Learn. The goal is to give creators one focused workspace for moving from an opportunity or idea toward published content and learning from what they create.",
  },
  {
    question: "Which platforms is FlowPost designed for?",
    answer:
      "The FlowPost product direction includes Facebook, Instagram, YouTube, TikTok, Bilibili, Snapchat, X, and other platforms over time. These platform representations describe the intended workflow and do not mean live integrations are currently available.",
  },
  {
    question: "How is FlowPost being developed?",
    answer:
      "FlowPost is being developed in phases. Phase 1 establishes the core creator workflow and product direction. More advanced discovery, creation, publishing integrations, and analytics capabilities are planned for future phases.",
  },
  {
    question: "Will FlowPost replace my existing creation tools?",
    answer:
      "No. FlowPost is being positioned as a connected creator workflow rather than a replacement for every specialized creation tool. The goal is to help creators organize the journey from discovery and ideas through creation, publishing, and learning.",
  },
  {
    question: "Is the dashboard showing real data?",
    answer:
      "No. The dashboard shown on this landing page is a static product preview used to communicate the intended FlowPost experience. The numbers, trends, and workflow shown are illustrative mock data.",
  },
];

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [workspaceView, setWorkspaceView] = useState("Dashboard");
  const [discoverItems, setDiscoverItems] = useState(() => {
    try {
      const stored = window.localStorage.getItem("flowpost-discover-items");
      return stored ? JSON.parse(stored) : discoverOpportunities.map((item, index) => ({ ...item, id: `seed-${index + 1}`, source: "sample" }));
    } catch {
      return discoverOpportunities.map((item, index) => ({ ...item, id: `seed-${index + 1}`, source: "sample" }));
    }
  });
  const [discoverQuery, setDiscoverQuery] = useState("");
  const [discoverCategory, setDiscoverCategory] = useState("All");
  const [showDiscoverForm, setShowDiscoverForm] = useState(false);
  const [discoverForm, setDiscoverForm] = useState({ title: "", category: "General", description: "", platforms: "Facebook, Instagram, YouTube" });
  const [savedIdeas, setSavedIdeas] = useState(() => {
    try {
      const storedIdeas = window.localStorage.getItem("flowpost-saved-ideas");
      return storedIdeas ? JSON.parse(storedIdeas) : [];
    } catch {
      return [];
    }
  });
  const [researchData, setResearchData] = useState(() => {
    try {
      const storedResearch = window.localStorage.getItem("flowpost-research");
      return storedResearch ? JSON.parse(storedResearch) : {};
    } catch {
      return {};
    }
  });

  const [activeResearchId, setActiveResearchId] = useState(null);
  const [ideaFormOpen, setIdeaFormOpen] = useState(false);
  const [editingIdeaId, setEditingIdeaId] = useState(null);
  const [ideaSearch, setIdeaSearch] = useState("");
  const [ideaCategoryFilter, setIdeaCategoryFilter] = useState("All");
  const [ideaForm, setIdeaForm] = useState({
    title: "",
    category: "General",
    description: "",
    platforms: "Facebook, Instagram, YouTube",
  });
  const [createData, setCreateData] = useState(() => {
    try {
      const storedCreate = window.localStorage.getItem("flowpost-create");
      return storedCreate ? JSON.parse(storedCreate) : {};
    } catch {
      return {};
    }
  });
  const [activeCreateId, setActiveCreateId] = useState(null);
  const [savedFlash, setSavedFlash] = useState(null);
  const [cloudConfig, setCloudConfig] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem("flowpost-cloud-config") || "{}"); }
    catch { return {}; }
  });
  const [cloudStatus, setCloudStatus] = useState("");
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudVersion, setCloudVersion] = useState(null);

  const currentWorkspaceData = () => ({
    ideas: savedIdeas,
    research: researchData,
    drafts: createData,
    discover: discoverItems,
  });

  const updateCloudConfig = (updates) => {
    setCloudConfig((current) => {
      const next = { ...current, ...updates };
      try { window.localStorage.setItem("flowpost-cloud-config", JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const createRemoteWorkspace = async () => {
    if (!cloudConfig.apiUrl) { setCloudStatus("Enter your Worker API URL first."); return; }
    setCloudBusy(true); setCloudStatus("Creating cloud workspace…");
    try {
      const result = await createCloudWorkspace(cloudConfig.apiUrl, currentWorkspaceData());
      updateCloudConfig({ workspaceId: result.id, token: result.token });
      setCloudVersion(result.version);
      setCloudStatus("Cloud workspace created. Save your access token securely; it is shown only once by the API.");
    } catch (error) { setCloudStatus(error.message); }
    finally { setCloudBusy(false); }
  };

  const pullRemoteWorkspace = async () => {
    if (!cloudConfig.apiUrl || !cloudConfig.workspaceId || !cloudConfig.token) { setCloudStatus("Enter the Worker URL, workspace ID, and access token."); return; }
    setCloudBusy(true); setCloudStatus("Loading cloud workspace…");
    try {
      const result = await loadCloudWorkspace(cloudConfig.apiUrl, cloudConfig.workspaceId, cloudConfig.token);
      const validation = validateWorkspaceBackup(result.data);
      if (!validation.valid) throw new Error("Cloud data failed validation: " + validation.error);
      if (!window.confirm("Replace this browser's current workspace with the cloud copy? Export a backup first if needed.")) { setCloudStatus("Cloud load cancelled."); return; }
      setSavedIdeas(result.data.ideas); setResearchData(result.data.research); setCreateData(result.data.drafts); setDiscoverItems(result.data.discover || []);
      setCloudVersion(result.version); setCloudStatus("Cloud workspace loaded into this browser.");
    } catch (error) { setCloudStatus(error.message); }
    finally { setCloudBusy(false); }
  };

  const pushRemoteWorkspace = async () => {
    if (!cloudConfig.apiUrl || !cloudConfig.workspaceId || !cloudConfig.token) { setCloudStatus("Enter the Worker URL, workspace ID, and access token."); return; }
    if (!Number.isInteger(cloudVersion)) { setCloudStatus("Load the cloud workspace first so its current version can be checked."); return; }
    setCloudBusy(true); setCloudStatus("Saving workspace to cloud…");
    try {
      const result = await saveCloudWorkspace(cloudConfig.apiUrl, cloudConfig.workspaceId, cloudConfig.token, currentWorkspaceData(), cloudVersion);
      setCloudVersion(result.version); setCloudStatus("Cloud workspace saved. Version " + result.version + ".");
    } catch (error) { setCloudStatus(error.status === 409 ? "Cloud save conflict. Load the latest cloud copy before saving again." : error.message); }
    finally { setCloudBusy(false); }
  };

  const rotateRemoteToken = async () => {
    if (!cloudConfig.apiUrl || !cloudConfig.workspaceId || !cloudConfig.token) { setCloudStatus("Connect a cloud workspace first."); return; }
    if (!window.confirm("Rotate the cloud access token? The old token will stop working immediately.")) return;
    setCloudBusy(true); setCloudStatus("Rotating access token…");
    try {
      const result = await rotateCloudWorkspaceToken(cloudConfig.apiUrl, cloudConfig.workspaceId, cloudConfig.token);
      updateCloudConfig({ token: result.token }); setCloudStatus("Access token rotated. Update your secure backup with the new token.");
    } catch (error) { setCloudStatus(error.message); }
    finally { setCloudBusy(false); }
  };

  const flashSaved = (kind) => {
    setSavedFlash(kind);
    window.setTimeout(() => setSavedFlash(null), 1800);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem("flowpost-discover-items", JSON.stringify(discoverItems));
    } catch {
      // Local storage may be unavailable in some browser environments.
    }
  }, [discoverItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "flowpost-saved-ideas",
        JSON.stringify(savedIdeas)
      );
    } catch {
      // Local storage may be unavailable in some browser environments.
    }
  }, [savedIdeas]);
  useEffect(() => {
    try {
      window.localStorage.setItem(
        "flowpost-research",
        JSON.stringify(researchData)
      );
    } catch {
      // Local storage may be unavailable in some browser environments.
    }
  }, [researchData]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "flowpost-create",
        JSON.stringify(createData)
      );
    } catch {
      // Local storage may be unavailable in some browser environments.
    }
  }, [createData]);

  const navigateTo = (id) => {
    scrollTo(id);
    setMenuOpen(false);
  };

  const openWorkspace = () => {
    setWorkspaceOpen(true);
    setWorkspaceView("Dashboard");
    setMenuOpen(false);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const openWorkspaceView = (view) => {
    setWorkspaceView(view);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const closeWorkspace = () => {
    setWorkspaceOpen(false);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const addDiscoverItem = (event) => {
    event.preventDefault();
    const title = discoverForm.title.trim();
    if (!title) return;
    const id = typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `discover-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setDiscoverItems((items) => [...items, {
      id, title, category: discoverForm.category.trim() || "General",
      description: discoverForm.description.trim(),
      platforms: [...new Set(discoverForm.platforms.split(",").map((item) => item.trim()).filter(Boolean))],
      signal: "Added by you", source: "manual",
      createdAt: new Date().toISOString(),
    }]);
    setDiscoverForm({ title: "", category: "General", description: "", platforms: "Facebook, Instagram, YouTube" });
    setShowDiscoverForm(false);
  };

  const removeDiscoverItem = (id) => {
    setDiscoverItems((items) => items.filter((item) => item.id !== id));
  };

  const filteredDiscoverItems = discoverItems.filter((item) => {
    const query = discoverQuery.trim().toLowerCase();
    const matchesQuery = !query || [item.title, item.description, item.category, ...(item.platforms || [])]
      .some((value) => String(value || "").toLowerCase().includes(query));
    return matchesQuery && (discoverCategory === "All" || item.category === discoverCategory);
  });
  const discoverCategories = ["All", ...new Set(discoverItems.map((item) => item.category).filter(Boolean))];

  const saveIdea = (opportunity) => {
    setSavedIdeas((currentIdeas) => {
      if (currentIdeas.some((idea) => idea.title === opportunity.title)) {
        return currentIdeas;
      }

      const id = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `saved-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      return [
        ...currentIdeas,
        {
          ...opportunity,
          id,
          status: "Saved",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          origin: "discover",
        },
      ];
    });

    openWorkspaceView("Ideas");
  };

  const resetIdeaForm = () => {
    setIdeaForm({ title: "", category: "General", description: "", platforms: "Facebook, Instagram, YouTube" });
    setEditingIdeaId(null);
    setIdeaFormOpen(false);
  };

  const submitIdea = (event) => {
    event.preventDefault();
    const title = ideaForm.title.trim();
    if (!title) return;
    const platformsList = [...new Set(ideaForm.platforms.split(",").map((item) => item.trim()).filter(Boolean))];
    const timestamp = new Date().toISOString();

    if (editingIdeaId) {
      setSavedIdeas((items) => items.map((item) => item.id === editingIdeaId
        ? { ...item, title, category: ideaForm.category.trim() || "General", description: ideaForm.description.trim(), platforms: platformsList, updatedAt: timestamp }
        : item));
      setResearchData((items) => items[editingIdeaId]
        ? { ...items, [editingIdeaId]: { ...items[editingIdeaId], title, category: ideaForm.category.trim() || "General", updatedAt: timestamp } }
        : items);
    } else {
      const id = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `idea-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setSavedIdeas((items) => [...items, {
        id, title, category: ideaForm.category.trim() || "General",
        description: ideaForm.description.trim(), platforms: platformsList,
        status: "Saved", createdAt: timestamp, updatedAt: timestamp, origin: "manual",
      }]);
    }
    resetIdeaForm();
  };

  const editIdea = (idea) => {
    setEditingIdeaId(idea.id);
    setIdeaForm({
      title: idea.title || "",
      category: idea.category || "General",
      description: idea.description || "",
      platforms: (idea.platforms || []).join(", "),
    });
    setIdeaFormOpen(true);
  };

  const filteredIdeas = savedIdeas.filter((idea) => {
    const query = ideaSearch.trim().toLowerCase();
    const matchesQuery = !query || [idea.title, idea.description, idea.category, ...(idea.platforms || [])]
      .some((value) => String(value || "").toLowerCase().includes(query));
    const matchesCategory = ideaCategoryFilter === "All" || idea.category === ideaCategoryFilter;
    return matchesQuery && matchesCategory;
  });
  const ideaCategories = ["All", ...new Set(savedIdeas.map((idea) => idea.category).filter(Boolean))];
  const researchItems = Object.values(researchData).sort((a, b) =>
    String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""))
  );

  const removeResearch = (ideaId) => {
    setResearchData((items) => {
      const { [ideaId]: _removed, ...rest } = items;
      return rest;
    });
    setActiveResearchId((current) => current === ideaId ? null : current);
  };

  const removeIdea = (ideaId) => {
    setSavedIdeas((currentIdeas) =>
      currentIdeas.filter((idea) => idea.id !== ideaId)
    );

    setResearchData((currentResearch) => {
      const { [ideaId]: _removed, ...rest } = currentResearch;
      return rest;
    });

    setCreateData((currentCreate) => {
      const { [ideaId]: _removed, ...rest } = currentCreate;
      return rest;
    });

    setActiveResearchId((currentId) => (currentId === ideaId ? null : currentId));
    setActiveCreateId((currentId) => (currentId === ideaId ? null : currentId));
  };

  const startResearch = (idea) => {
    setResearchData((currentResearch) => ({
      ...currentResearch,
      [idea.id]: {
        ...(currentResearch[idea.id] || {}),
        ideaId: idea.id,
        title: idea.title,
        category: idea.category,
        notes: currentResearch[idea.id]?.notes || "",
        findings: currentResearch[idea.id]?.findings || "",
        sources: currentResearch[idea.id]?.sources || "",
        updatedAt: new Date().toISOString(),
      },
    }));

    setSavedIdeas((currentIdeas) =>
      currentIdeas.map((currentIdea) =>
        currentIdea.id === idea.id && currentIdea.status === "Saved"
          ? { ...currentIdea, status: "Researching" }
          : currentIdea
      )
    );

    setActiveResearchId(idea.id);
    openWorkspaceView("Research");
  };

  const updateResearchField = (field, value) => {
    if (!activeResearchId) return;

    setResearchData((currentResearch) => ({
      ...currentResearch,
      [activeResearchId]: {
        ...(currentResearch[activeResearchId] || {}),
        [field]: value,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const saveResearch = () => {
    if (!activeResearchId) return;
    flashSaved("research");

    setSavedIdeas((currentIdeas) =>
      currentIdeas.map((currentIdea) =>
        currentIdea.id === activeResearchId && currentIdea.status === "Saved"
          ? { ...currentIdea, status: "Researching" }
          : currentIdea
      )
    );
  };

  const openResearchForIdea = (idea) => {
    if (!researchData[idea.id]) {
      startResearch(idea);
      return;
    }

    setActiveResearchId(idea.id);
    openWorkspaceView("Research");
  };

  const startCreate = (idea) => {
    setCreateData((currentCreate) => ({
      ...currentCreate,
      [idea.id]: {
        ...(currentCreate[idea.id] || {}),
        ideaId: idea.id,
        title: currentCreate[idea.id]?.title || idea.title,
        format: currentCreate[idea.id]?.format || "Short-form video",
        platform:
          currentCreate[idea.id]?.platform ||
          idea.platforms?.find((platform) =>
            platforms.includes(platform) && platform !== "Others"
          ) ||
          "YouTube",
        brief: currentCreate[idea.id]?.brief || "",
        hook: currentCreate[idea.id]?.hook || "",
        script: currentCreate[idea.id]?.script || "",
        cta: currentCreate[idea.id]?.cta || "",
        status: currentCreate[idea.id]?.status || "Draft",
        updatedAt: new Date().toISOString(),
      },
    }));

    setActiveCreateId(idea.id);
    openWorkspaceView("Create");
  };

  const updateCreateField = (field, value) => {
    if (!activeCreateId) return;

    setCreateData((currentCreate) => ({
      ...currentCreate,
      [activeCreateId]: {
        ...(currentCreate[activeCreateId] || {}),
        [field]: value,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const validateActiveDraft = () => {
    const draft = createData[activeCreateId] || {};
    if (!String(draft.title || "").trim()) {
      flashSaved("invalid-title");
      return false;
    }
    if (![draft.brief, draft.hook, draft.script].some((value) => String(value || "").trim())) {
      flashSaved("invalid-content");
      return false;
    }
    return true;
  };

  const saveDraft = () => {
    if (!activeCreateId || !validateActiveDraft()) return;
    flashSaved("draft");
    updateCreateRecord(activeCreateId, { status: "Draft" });
  };

  const moveToPublish = () => {
    if (!activeCreateId || !validateActiveDraft()) return;
    updateCreateRecord(activeCreateId, { status: "Ready to publish", scheduledAt: "" });
    openWorkspaceView("Publish");
  };

  const getActiveCreateIdea = () => {
    if (!activeCreateId) return null;
    return savedIdeas.find((idea) => idea.id === activeCreateId) || null;
  };

  const createItems = Object.values(createData);
  const workspaceStats = [
    ["Ideas", savedIdeas.length],
    ["Research records", researchItems.length],
    ["Drafts", createItems.filter((item) => item.status === "Draft").length],
    ["Ready for review", createItems.filter((item) => item.status === "Ready to publish").length],
    ["Published (manual)", createItems.filter((item) => item.status === "Published").length],
  ];
  const updateCreateRecord = (ideaId, updates) => {
    setCreateData((items) => ({ ...items, [ideaId]: { ...(items[ideaId] || {}), ...updates, updatedAt: new Date().toISOString() } }));
  };
  const publishQueue = createItems.filter((item) => ["Ready to publish", "Scheduled"].includes(item.status));
  const publishedItems = createItems.filter((item) => item.status === "Published");
  const recentActivity = [
    ...savedIdeas.map((item) => ({ id: `idea-${item.id}`, title: item.title, detail: `Idea · ${item.category || "General"}`, date: item.updatedAt || item.createdAt })),
    ...researchItems.map((item) => ({ id: `research-${item.ideaId}`, title: item.title, detail: "Research updated", date: item.updatedAt })),
    ...createItems.map((item) => ({ id: `draft-${item.ideaId}`, title: item.title || "Untitled content", detail: `Content · ${item.status || "Draft"}`, date: item.updatedAt })),
  ].filter((item) => item.date).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6);
  const nextActions = [
    ...savedIdeas.filter((idea) => idea.status === "Saved").map((idea) => ({ id: idea.id, title: idea.title, label: "Start research", action: () => startResearch(idea) })),
    ...createItems.filter((item) => item.status === "Draft").map((item) => ({ id: item.ideaId, title: item.title || "Untitled draft", label: "Continue draft", action: () => { setActiveCreateId(item.ideaId); openWorkspaceView("Create"); } })),
    ...publishQueue.map((item) => ({ id: item.ideaId, title: item.title || "Untitled content", label: "Review queue", action: () => openWorkspaceView("Publish") })),
  ].slice(0, 5);

  return (
    <div className="app">
      {workspaceOpen ? (
        <section className="workspace-shell">
          <aside className="workspace-sidebar">
            <div className="workspace-brand">
              <span className="brand-mark">F</span>
              <span>FlowPost</span>
            </div>

            <nav className="workspace-nav" aria-label="Workspace navigation">
              {[
                ["Dashboard", "⌂"],
                ["Discover", "◫"],
                ["Ideas", "✦"],
                ["Research", "⌕"],
                ["Create", "✎"],
                ["Publish", "◷"],
                ["Analytics", "↗"],
              ].map(([label, icon]) => (
                <button
                  className={`workspace-nav-item ${workspaceView === label ? "active" : ""}`}
                  type="button"
                  key={label}
                  onClick={() => openWorkspaceView(label)}
                >
                  <span aria-hidden="true">{icon}</span>
                  {label}
                </button>
              ))}
            </nav>

            <div className="workspace-sidebar-bottom">
              <button
                className={`workspace-nav-item ${workspaceView === "Settings" ? "active" : ""}`}
                type="button"
                onClick={() => openWorkspaceView("Settings")}
              >
                <span aria-hidden="true">⚙</span>
                Settings
              </button>

              <button className="workspace-back" type="button" onClick={closeWorkspace}>
                ← Back to FlowPost
              </button>
            </div>
          </aside>

          <main className="workspace-main">
            {workspaceView === "Dashboard" && (
              <>
                <header className="workspace-header">
                  <div>
                    <span className="section-label">WORKSPACE</span>
                    <h1>Content overview</h1>
                    <p>Your creator workflow, from discovery to publishing.</p>
                  </div>

                  <button
                    className="primary-button"
                    type="button"
                    onClick={() => openWorkspaceView("Ideas")}
                  >
                    + Create from idea
                  </button>
                </header>

                <div className="workspace-stats">
                  {workspaceStats.map(([label, value]) => (
                    <div className="workspace-stat-card" key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>

                <div className="workspace-grid">
                  <section className="workspace-card">
                    <div className="workspace-card-header"><div><span className="section-label">RECENT ACTIVITY</span><h2>Latest workspace updates</h2></div></div>
                    {recentActivity.length === 0 ? <p>Your activity will appear here as you add ideas, research, and drafts.</p> :
                      <div className="workspace-trends">{recentActivity.map((item) => <div className="workspace-trend" key={item.id}><span className="workspace-trend-number">•</span><span><strong>{item.title}</strong><small>{item.detail} · {new Date(item.date).toLocaleDateString()}</small></span></div>)}</div>}
                  </section>
                  <section className="workspace-card">
                    <div className="workspace-card-header"><div><span className="section-label">NEXT ACTIONS</span><h2>Keep your workflow moving</h2></div></div>
                    {nextActions.length === 0 ? <p>No pending actions. Add a new idea or explore your opportunity library.</p> :
                      <div className="workspace-trends">{nextActions.map((item) => <button className="workspace-trend" type="button" key={item.id} onClick={item.action}><span className="workspace-trend-number">→</span><span>{item.title}</span><span>{item.label}</span></button>)}</div>}
                    <div className="workspace-create-actions"><button className="secondary-button" type="button" onClick={() => openWorkspaceView("Discover")}>Discover opportunities</button><button className="secondary-button" type="button" onClick={() => openWorkspaceView("Ideas")}>Open ideas</button></div>
                  </section>
                </div>
              </>
            )}

            {workspaceView === "Discover" && (
              <>
                <header className="workspace-header"><div><span className="section-label">DISCOVER</span><h1>Content opportunities</h1><p>Manage your own opportunity backlog. Sample entries are illustrative, not live trend data.</p></div><button className="primary-button" type="button" onClick={() => setShowDiscoverForm((value) => !value)}>+ Add opportunity</button></header>
                {showDiscoverForm && <form className="workspace-card workspace-idea-form" onSubmit={addDiscoverItem}>
                  <div className="workspace-card-header"><div><span className="section-label">NEW OPPORTUNITY</span><h2>Add an opportunity</h2></div></div>
                  <div className="workspace-form-grid">
                    <label><span>Title *</span><input required maxLength={140} value={discoverForm.title} onChange={(event) => setDiscoverForm((form) => ({ ...form, title: event.target.value }))} placeholder="Opportunity title"/></label>
                    <label><span>Category</span><input maxLength={40} value={discoverForm.category} onChange={(event) => setDiscoverForm((form) => ({ ...form, category: event.target.value }))}/></label>
                    <label><span>Platforms</span><input value={discoverForm.platforms} onChange={(event) => setDiscoverForm((form) => ({ ...form, platforms: event.target.value }))}/></label>
                  </div>
                  <label><span>Description</span><textarea rows={3} maxLength={1200} value={discoverForm.description} onChange={(event) => setDiscoverForm((form) => ({ ...form, description: event.target.value }))}/></label>
                  <div className="workspace-create-actions"><button className="secondary-button" type="button" onClick={() => setShowDiscoverForm(false)}>Cancel</button><button className="primary-button" type="submit">Save opportunity</button></div>
                </form>}
                <section className="workspace-card workspace-idea-tools">
                  <label><span>Search opportunities</span><input type="search" value={discoverQuery} onChange={(event) => setDiscoverQuery(event.target.value)} placeholder="Search title, description, category, platform"/></label>
                  <label><span>Category</span><select value={discoverCategory} onChange={(event) => setDiscoverCategory(event.target.value)}>{discoverCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
                  <span className="workspace-idea-count">{filteredDiscoverItems.length} of {discoverItems.length} opportunities</span>
                </section>
                {filteredDiscoverItems.length === 0 ? <section className="workspace-empty"><h2>No matching opportunities</h2><p>Try a different search or add a new opportunity.</p></section> :
                  <div className="workspace-discover-grid">{filteredDiscoverItems.map((opportunity) => <article className="workspace-card workspace-opportunity" key={opportunity.id}>
                    <div className="workspace-opportunity-top"><span className="section-label">{opportunity.category}</span><span className="workspace-signal">{opportunity.source === "manual" ? "Your entry" : opportunity.signal}</span></div>
                    <h2>{opportunity.title}</h2><p>{opportunity.description}</p>
                    <div className="workspace-platform-tags">{(opportunity.platforms || []).map((platform) => <span key={platform}>{platform}</span>)}</div>
                    <div className="workspace-opportunity-actions"><button className="primary-button" type="button" onClick={() => saveIdea(opportunity)}>{savedIdeas.some((idea) => idea.title === opportunity.title) ? "Already saved" : "Save to Ideas"}</button>{opportunity.source === "manual" && <button className="secondary-button workspace-save-button" type="button" onClick={() => removeDiscoverItem(opportunity.id)}>Delete</button>}</div>
                  </article>)}</div>}
              </>
            )}

            {workspaceView === "Ideas" && (
              <>
                <header className="workspace-header">
                  <div>
                    <span className="section-label">IDEAS LIBRARY</span>
                    <h1>Ideas</h1>
                    <p>Create, organize, search, edit, and develop your content ideas.</p>
                  </div>
                  <button className="primary-button" type="button" onClick={() => { setIdeaFormOpen(true); setEditingIdeaId(null); }}>
                    + New idea
                  </button>
                </header>

                {ideaFormOpen && (
                  <form className="workspace-card workspace-idea-form" onSubmit={submitIdea}>
                    <div className="workspace-card-header">
                      <div>
                        <span className="section-label">{editingIdeaId ? "EDIT IDEA" : "NEW IDEA"}</span>
                        <h2>{editingIdeaId ? "Update idea details" : "Add an idea to your library"}</h2>
                      </div>
                    </div>
                    <div className="workspace-form-grid">
                      <label>
                        <span>Title *</span>
                        <input required maxLength={140} value={ideaForm.title} onChange={(event) => setIdeaForm((form) => ({ ...form, title: event.target.value }))} placeholder="Give your idea a clear title" />
                      </label>
                      <label>
                        <span>Category</span>
                        <input maxLength={40} value={ideaForm.category} onChange={(event) => setIdeaForm((form) => ({ ...form, category: event.target.value }))} placeholder="e.g. AI, Education, Business" />
                      </label>
                      <label>
                        <span>Platforms (comma separated)</span>
                        <input value={ideaForm.platforms} onChange={(event) => setIdeaForm((form) => ({ ...form, platforms: event.target.value }))} placeholder="Facebook, YouTube, X" />
                      </label>
                    </div>
                    <label className="workspace-idea-description">
                      <span>Description / angle</span>
                      <textarea rows={3} maxLength={1200} value={ideaForm.description} onChange={(event) => setIdeaForm((form) => ({ ...form, description: event.target.value }))} placeholder="What is the idea about, and why might it matter?" />
                    </label>
                    <div className="workspace-create-actions">
                      <button className="secondary-button" type="button" onClick={resetIdeaForm}>Cancel</button>
                      <button className="primary-button" type="submit">{editingIdeaId ? "Save changes" : "Add idea"}</button>
                    </div>
                  </form>
                )}

                <section className="workspace-card workspace-idea-tools">
                  <label>
                    <span>Search ideas</span>
                    <input type="search" value={ideaSearch} onChange={(event) => setIdeaSearch(event.target.value)} placeholder="Search title, description, category, or platform" />
                  </label>
                  <label>
                    <span>Category</span>
                    <select value={ideaCategoryFilter} onChange={(event) => setIdeaCategoryFilter(event.target.value)}>
                      {ideaCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                    </select>
                  </label>
                  <span className="workspace-idea-count">{filteredIdeas.length} of {savedIdeas.length} ideas</span>
                </section>

                {savedIdeas.length === 0 ? (
                  <section className="workspace-empty">
                    <span className="section-label">IDEAS LIBRARY</span>
                    <h2>No ideas yet</h2>
                    <p>Create your first idea or save an opportunity from Discover.</p>
                    <button className="primary-button" type="button" onClick={() => setIdeaFormOpen(true)}>Create first idea</button>
                  </section>
                ) : filteredIdeas.length === 0 ? (
                  <section className="workspace-empty"><strong>No matching ideas</strong><p>Try another search term or category.</p></section>
                ) : (
                  <div className="workspace-discover-grid">
                    {filteredIdeas.map((idea) => (
                      <article className="workspace-card workspace-opportunity" key={idea.id}>
                        <div className="workspace-opportunity-top">
                          <span className="section-label">{idea.category || "General"}</span>
                          <span className="workspace-signal">{idea.status || "Saved"}</span>
                        </div>
                        <h2>{idea.title}</h2>
                        <p>{idea.description || "No description added yet."}</p>
                        <div className="workspace-platform-tags">
                          {(idea.platforms || []).map((platform) => <span key={platform}>{platform}</span>)}
                        </div>
                        <div className="workspace-opportunity-actions">
                          <button className="primary-button" type="button" onClick={() => startResearch(idea)}>Open research <span aria-hidden="true">→</span></button>
                          <button className="secondary-button workspace-save-button" type="button" onClick={() => editIdea(idea)}>Edit</button>
                          <button className="secondary-button workspace-save-button" type="button" onClick={() => removeIdea(idea.id)}>Delete</button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}

            {workspaceView === "Research" && (
              <>
                <header className="workspace-header">
                  <div>
                    <span className="section-label">RESEARCH</span>
                    <h1>Develop your idea</h1>
                    <p>
                      Turn a saved opportunity into a research-backed content direction.
                    </p>
                  </div>

                  <span className="badge">
                    {activeResearchId && researchData[activeResearchId]
                      ? "Researching"
                      : "Start with an idea"}
                  </span>
                </header>

                {!activeResearchId || !researchData[activeResearchId] ? (
                  researchItems.length === 0 ? (
                    <section className="workspace-empty">
                      <span className="section-label">RESEARCH LIBRARY</span>
                      <h2>No research records yet</h2>
                      <p>Start research from any idea in your Ideas library. Your notes, findings, and references will appear here.</p>
                      <button className="primary-button" type="button" onClick={() => openWorkspaceView("Ideas")}>Open Ideas <span aria-hidden="true">→</span></button>
                    </section>
                  ) : (
                    <div className="workspace-discover-grid">
                      {researchItems.map((record) => (
                        <article className="workspace-card workspace-opportunity" key={record.ideaId}>
                          <div className="workspace-opportunity-top"><span className="section-label">{record.category || "General"}</span><span className="workspace-signal">Updated {record.updatedAt ? new Date(record.updatedAt).toLocaleDateString() : "—"}</span></div>
                          <h2>{record.title}</h2>
                          <p>{record.findings || record.notes || "Research record started. Add notes, findings, and source references."}</p>
                          <div className="workspace-platform-tags"><span>{record.sources ? "Sources added" : "No sources yet"}</span></div>
                          <div className="workspace-opportunity-actions">
                            <button className="primary-button" type="button" onClick={() => { setActiveResearchId(record.ideaId); }}>Continue research</button>
                            <button className="secondary-button workspace-save-button" type="button" onClick={() => removeResearch(record.ideaId)}>Delete research</button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )
                ) : (
                  <div className="workspace-research">
                    <section className="workspace-card workspace-research-brief">
                      <div className="workspace-card-header">
                        <div>
                          <span className="section-label">
                            {researchData[activeResearchId].category}
                          </span>
                          <h2>{researchData[activeResearchId].title}</h2>
                        </div>
                        <span className="badge">Saved idea</span>
                      </div>

                      <p>
                        Build enough context to decide what the content should say,
                        who it should help, and why it is worth creating.
                      </p>
                    </section>

                    <div className="workspace-research-grid">
                      <section className="workspace-card workspace-research-panel">
                        <div className="workspace-card-header">
                          <div>
                            <span className="section-label">NOTES</span>
                            <h2>Research notes</h2>
                          </div>
                        </div>

                        <textarea
                          value={researchData[activeResearchId].notes || ""}
                          onChange={(event) =>
                            updateResearchField("notes", event.target.value)
                          }
                          placeholder="Capture context, questions, audience needs, competitors, examples, or useful observations..."
                          rows={9}
                        />
                      </section>

                      <section className="workspace-card workspace-research-panel">
                        <div className="workspace-card-header">
                          <div>
                            <span className="section-label">FINDINGS</span>
                            <h2>Key findings</h2>
                          </div>
                        </div>

                        <textarea
                          value={researchData[activeResearchId].findings || ""}
                          onChange={(event) =>
                            updateResearchField("findings", event.target.value)
                          }
                          placeholder="Summarize the strongest facts, patterns, insights, or angles you discovered..."
                          rows={9}
                        />
                      </section>
                    </div>

                    <section className="workspace-card workspace-research-panel">
                      <div className="workspace-card-header">
                        <div>
                          <span className="section-label">SOURCES</span>
                          <h2>Sources & references</h2>
                        </div>
                        <span className="badge">Add your references</span>
                      </div>

                      <textarea
                        value={researchData[activeResearchId].sources || ""}
                        onChange={(event) =>
                          updateResearchField("sources", event.target.value)
                        }
                        placeholder="Paste source URLs, reports, articles, studies, or other references used for your research..."
                        rows={6}
                      />

                      <div className="workspace-research-actions">
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => setActiveResearchId(null)}
                        >
                          ← Research Library
                        </button>
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => openWorkspaceView("Ideas")}
                        >
                          Ideas
                        </button>

                        <button
                          className="primary-button"
                          type="button"
                          onClick={saveResearch}
                        >
                          {savedFlash === "research" ? "Saved" : "Save Research"}
                          <span aria-hidden="true">✓</span>
                        </button>

                        <button
                          className="primary-button"
                          type="button"
                          onClick={() => {
                            const idea = savedIdeas.find(
                              (savedIdea) => savedIdea.id === activeResearchId
                            );

                            if (idea) {
                              startCreate(idea);
                            } else {
                              openWorkspaceView("Create");
                            }
                          }}
                        >
                          Move to Create
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                    </section>
                  </div>
                )}
              </>
            )}

            {workspaceView === "Create" && (
              <>
                <header className="workspace-header">
                  <div>
                    <span className="section-label">CREATE</span>
                    <h1>Build your content</h1>
                    <p>
                      Turn a researched idea into a clear, platform-ready content draft.
                    </p>
                  </div>

                  <span className="badge">
                    {activeCreateId && createData[activeCreateId]
                      ? createData[activeCreateId].status || "Draft"
                      : "Start with an idea"}
                  </span>
                </header>

                {!activeCreateId || !getActiveCreateIdea() ? (
                  <section className="workspace-empty">
                    <span className="section-label">CREATE WORKSPACE</span>
                    <h1>Select an idea to create</h1>
                    <p>
                      Start from a saved idea in Ideas. Your research and draft content
                      will stay connected to that idea.
                    </p>
                    <button
                      className="primary-button"
                      type="button"
                      onClick={() => openWorkspaceView("Ideas")}
                    >
                      Open Ideas
                      <span aria-hidden="true">→</span>
                    </button>
                  </section>
                ) : (
                  <div className="workspace-create">
                    <section className="workspace-card workspace-create-brief">
                      <div className="workspace-card-header">
                        <div>
                          <span className="section-label">
                            {getActiveCreateIdea().category}
                          </span>
                          <h2>{getActiveCreateIdea().title}</h2>
                        </div>
                        <span className="badge">Content draft</span>
                      </div>

                      <p>
                        Shape the idea into a focused piece of content. Keep the core
                        message consistent while adapting the format and platform.
                      </p>

                      <div className="workspace-form-grid">
                        <label>
                          <span>Content title</span>
                          <input
                            type="text"
                            value={createData[activeCreateId].title || ""}
                            onChange={(event) =>
                              updateCreateField("title", event.target.value)
                            }
                            placeholder="Give your content a clear working title"
                          />
                        </label>

                        <label>
                          <span>Format</span>
                          <select
                            value={createData[activeCreateId].format || ""}
                            onChange={(event) =>
                              updateCreateField("format", event.target.value)
                            }
                          >
                            <option>Short-form video</option>
                            <option>Long-form video</option>
                            <option>Carousel</option>
                            <option>Social post</option>
                            <option>Thread</option>
                            <option>Newsletter</option>
                          </select>
                        </label>

                        <label>
                          <span>Platform</span>
                          <select
                            value={createData[activeCreateId].platform || ""}
                            onChange={(event) =>
                              updateCreateField("platform", event.target.value)
                            }
                          >
                            {platforms
                              .filter((platform) => platform !== "Others")
                              .map((platform) => (
                                <option key={platform}>{platform}</option>
                              ))}
                          </select>
                        </label>
                      </div>
                    </section>

                    <div className="workspace-create-grid">
                      <section className="workspace-card workspace-create-panel">
                        <div className="workspace-card-header">
                          <div>
                            <span className="section-label">DIRECTION</span>
                            <h2>Content brief</h2>
                          </div>
                        </div>

                        <div className="workspace-create-stack">
                          <label>
                            <span>Brief</span>
                            <textarea
                              value={createData[activeCreateId].brief || ""}
                              onChange={(event) =>
                                updateCreateField("brief", event.target.value)
                              }
                              placeholder="What should this content communicate? Who is it for? What should the audience understand or do?"
                              rows={7}
                            />
                          </label>

                          <label>
                            <span>Hook</span>
                            <textarea
                              value={createData[activeCreateId].hook || ""}
                              onChange={(event) =>
                                updateCreateField("hook", event.target.value)
                              }
                              placeholder="Write the opening line or first visual idea."
                              rows={5}
                            />
                          </label>
                        </div>
                      </section>

                      <section className="workspace-card workspace-create-panel">
                        <div className="workspace-card-header">
                          <div>
                            <span className="section-label">CONTENT</span>
                            <h2>Script / caption</h2>
                          </div>
                        </div>

                        <div className="workspace-create-stack">
                          <label>
                            <span>Draft</span>
                            <textarea
                              value={createData[activeCreateId].script || ""}
                              onChange={(event) =>
                                updateCreateField("script", event.target.value)
                              }
                              placeholder="Build the main body of the content here..."
                              rows={11}
                            />
                          </label>

                          <label>
                            <span>Call to action</span>
                            <input
                              type="text"
                              value={createData[activeCreateId].cta || ""}
                              onChange={(event) =>
                                updateCreateField("cta", event.target.value)
                              }
                              placeholder="What should the audience do next?"
                            />
                          </label>
                        </div>
                      </section>
                    </div>

                    <section className="workspace-card workspace-create-panel">
                      <div className="workspace-create-feedback" role="status" aria-live="polite">
                        {savedFlash === "invalid-title" && "Add a content title before saving."}
                        {savedFlash === "invalid-content" && "Add at least a brief, hook, or script before saving."}
                        {savedFlash === "draft" && "Draft saved in this browser."}
                      </div>
                      <div className="workspace-create-actions">
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => openWorkspaceView("Research")}
                        >
                          ← Back to Research
                        </button>

                        <button
                          className="secondary-button"
                          type="button"
                          onClick={saveDraft}
                        >
                          {savedFlash === "draft" ? "Saved" : "Save Draft"}
                          <span aria-hidden="true">✓</span>
                        </button>

                        <button
                          className="primary-button"
                          type="button"
                          onClick={moveToPublish}
                        >
                          Move to Publish
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                    </section>
                  </div>
                )}
              </>
            )}

            {workspaceView === "Publish" && (
              <>
                <header className="workspace-header"><div><span className="section-label">PUBLISH WORKSPACE</span><h1>Review & publishing queue</h1><p>Plan content and record publication manually. FlowPost does not publish to social platforms.</p></div><span className="badge">{publishQueue.length} awaiting action</span></header>
                <section className="workspace-card"><strong>Local planning only</strong><p>Dates and status changes are stored in this browser. No platform account is connected and no content is sent externally.</p></section>
                <section className="workspace-card"><div className="workspace-card-header"><div><span className="section-label">REVIEW QUEUE</span><h2>Ready & scheduled</h2></div></div>
                  {publishQueue.length === 0 ? <div className="workspace-empty"><h2>Queue is clear</h2><p>Use “Move to Publish” from a content draft to add it here.</p><button className="secondary-button" type="button" onClick={() => openWorkspaceView("Ideas")}>Browse ideas</button></div> :
                    <div className="workspace-discover-grid">{publishQueue.map((item) => <article className="workspace-card workspace-opportunity" key={item.ideaId}>
                      <div className="workspace-opportunity-top"><span className="section-label">{item.platform || "Platform not set"}</span><span className="workspace-signal">{item.status}</span></div><h2>{item.title || "Untitled content"}</h2><p>{item.hook || item.brief || "No content brief added."}</p>
                      <label><span>Planned date</span><input type="date" value={item.scheduledAt || ""} onChange={(event) => updateCreateRecord(item.ideaId, { scheduledAt: event.target.value, status: event.target.value ? "Scheduled" : "Ready to publish" })}/></label>
                      <div className="workspace-opportunity-actions"><button className="secondary-button" type="button" onClick={() => { setActiveCreateId(item.ideaId); openWorkspaceView("Create"); }}>Edit draft</button><button className="primary-button" type="button" onClick={() => updateCreateRecord(item.ideaId, { status: "Published", publishedAt: new Date().toISOString(), scheduledAt: "" })}>Record as published</button></div>
                    </article>)}</div>}
                </section>
                <section className="workspace-card"><div className="workspace-card-header"><div><span className="section-label">PUBLISHED LOG</span><h2>Manually recorded</h2></div><span className="badge">{publishedItems.length} records</span></div>
                  {publishedItems.length === 0 ? <p>No publications recorded yet.</p> : <div className="workspace-discover-grid">{publishedItems.map((item) => <article className="workspace-card workspace-opportunity" key={item.ideaId}><span className="workspace-signal">Recorded as published</span><h2>{item.title || "Untitled content"}</h2><p>{item.platform || "Platform not specified"} · {item.publishedAt ? new Date(item.publishedAt).toLocaleString() : "Date not recorded"}</p><button className="secondary-button" type="button" onClick={() => updateCreateRecord(item.ideaId, { status: "Ready to publish", publishedAt: "" })}>Return to queue</button></article>)}</div>}
                </section>
              </>
            )}

            {workspaceView === "Analytics" && (
              <>
                <header className="workspace-header"><div><span className="section-label">ANALYTICS</span><h1>Performance log</h1><p>Enter results manually. No live platform analytics are connected.</p></div><span className="badge">Manual data</span></header>
                <div className="workspace-stats">
                  <div className="workspace-stat-card"><span>Content records</span><strong>{createItems.length}</strong></div>
                  <div className="workspace-stat-card"><span>Recorded published</span><strong>{publishedItems.length}</strong></div>
                  <div className="workspace-stat-card"><span>Total views</span><strong>{createItems.reduce((sum, item) => sum + (Number(item.views) || 0), 0).toLocaleString()}</strong></div>
                  <div className="workspace-stat-card"><span>Total engagements</span><strong>{createItems.reduce((sum, item) => sum + (Number(item.engagements) || 0), 0).toLocaleString()}</strong></div>
                </div>
                <div className="workspace-discover-grid">{createItems.length === 0 ? <section className="workspace-empty"><h2>No content records</h2><p>Create a draft to start tracking performance.</p></section> : createItems.map((item) => <article className="workspace-card workspace-opportunity" key={item.ideaId}><div className="workspace-opportunity-top"><span className="section-label">{item.platform || "Platform not set"}</span><span className="workspace-signal">{item.status || "Draft"}</span></div><h2>{item.title || "Untitled content"}</h2><div className="workspace-form-grid">
                  <label><span>Views</span><input type="number" min="0" step="1" value={item.views ?? ""} onChange={(event) => updateCreateRecord(item.ideaId, { views: event.target.value })}/></label>
                  <label><span>Engagements</span><input type="number" min="0" step="1" value={item.engagements ?? ""} onChange={(event) => updateCreateRecord(item.ideaId, { engagements: event.target.value })}/></label>
                  <label><span>Followers gained</span><input type="number" min="0" step="1" value={item.followersGained ?? ""} onChange={(event) => updateCreateRecord(item.ideaId, { followersGained: event.target.value })}/></label>
                </div></article>)}</div>
              </>
            )}

            {workspaceView === "Settings" && (
              <section className="workspace-card">
                <header className="workspace-header"><div><span className="section-label">SETTINGS</span><h1>Workspace settings</h1><p>Local backup and optional Cloudflare cloud workspace.</p></div></header>
                <p>Browser data remains available locally. Cloud sync is an explicit manual action in this Phase 2 milestone; nothing is uploaded automatically.</p>
                <div className="workspace-create-actions">
                  <button className="secondary-button" type="button" onClick={() => { const payload = { exportedAt: new Date().toISOString(), ideas: savedIdeas, research: researchData, drafts: createData, discover: discoverItems }; const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = `flowpost-backup-${new Date().toISOString().slice(0, 10)}.json`; link.click(); URL.revokeObjectURL(url); }}>Export workspace data</button>
                  <button className="secondary-button" type="button" onClick={() => { const input = document.createElement("input"); input.type = "file"; input.accept = "application/json,.json"; input.onchange = (event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { try { const backup = JSON.parse(String(reader.result)); const validation = validateWorkspaceBackup(backup); if (!validation.valid) throw new Error(validation.error); if (!window.confirm("Restore this backup and replace the current local workspace data? Export a backup first if you may need the current data.")) return; setSavedIdeas(backup.ideas); setResearchData(backup.research); setCreateData(backup.drafts); if (Array.isArray(backup.discover)) setDiscoverItems(backup.discover); window.alert("Workspace backup restored."); } catch { window.alert("Could not restore this backup. Check that it is a valid FlowPost export."); } }; reader.readAsText(file); }; input.click(); }}>Import workspace backup</button>
                </div>
                <div className="workspace-card" style={{ marginTop: "24px" }}>
                  <span className="section-label">PHASE 2 · CLOUD WORKSPACE</span>
                  <h2>Connect Cloudflare Worker</h2>
                  <p>Deploy the Worker and D1 database first. Then enter the Worker URL below. Do not share the access token.</p>
                  <div className="workspace-form-grid">
                    <label><span>Worker API URL</span><input type="url" placeholder="https://flowpost-api.your-subdomain.workers.dev" value={cloudConfig.apiUrl || ""} onChange={(event) => updateCloudConfig({ apiUrl: event.target.value })}/></label>
                    <label><span>Workspace ID</span><input value={cloudConfig.workspaceId || ""} onChange={(event) => updateCloudConfig({ workspaceId: event.target.value })}/></label>
                    <label><span>Access token</span><input type="password" autoComplete="off" value={cloudConfig.token || ""} onChange={(event) => updateCloudConfig({ token: event.target.value })}/></label>
                  </div>
                  <div className="workspace-create-actions">
                    <button className="primary-button" type="button" disabled={cloudBusy} onClick={createRemoteWorkspace}>Create cloud workspace</button>
                    <button className="secondary-button" type="button" disabled={cloudBusy} onClick={pullRemoteWorkspace}>Load cloud copy</button>
                    <button className="secondary-button" type="button" disabled={cloudBusy} onClick={pushRemoteWorkspace}>Save current data to cloud</button>
                    <button className="secondary-button" type="button" disabled={cloudBusy} onClick={rotateRemoteToken}>Rotate access token</button>
                  </div>
                  {cloudVersion !== null && <p>Last loaded/saved cloud version: {cloudVersion}</p>}
                  <p role="status" aria-live="polite">{cloudBusy ? "Working…" : cloudStatus}</p>
                  <p><strong>Security note:</strong> The token is stored in this browser's localStorage. Anyone with this browser profile can access the workspace. Use this personal MVP only on a trusted device; full account login and recovery are not implemented.</p>
                </div>
              </section>
            )}
          </main>
        </section>
      ) : (
        <>
          {/* Header */}
          <header className="site-header">
            <div className="container header-inner">
              <button
                className="brand"
                type="button"
                onClick={() => navigateTo("home")}
                aria-label="Go to FlowPost home"
              >
                <span
                  className="brand-mark"
                  aria-hidden="true"
                >
                  F
                </span>

                <span>FlowPost</span>
              </button>

              <button
                className={`menu-button ${
                  menuOpen ? "is-open" : ""
                }`}
                type="button"
                onClick={() =>
                  setMenuOpen((value) => !value)
                }
                aria-expanded={menuOpen}
                aria-controls="site-navigation"
                aria-label={
                  menuOpen
                    ? "Close navigation"
                    : "Open navigation"
                }
              >
                <span />
                <span />
                <span />
              </button>

              <nav
                id="site-navigation"
                className={`nav ${
                  menuOpen ? "nav-open" : ""
                }`}
                aria-label="Primary navigation"
              >
                <button
                  type="button"
                  onClick={() => navigateTo("features")}
                >
                  Features
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigateTo("how-it-works")
                  }
                >
                  How it works
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigateTo("platforms")
                  }
                >
                  Platforms
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo("faq")}
                >
                  FAQ
                </button>

                <button
                  className="nav-cta"
                  type="button"
                  onClick={openWorkspace}
                >
                  Get started
                </button>
              </nav>
            </div>
          </header>

          <main>
            {/* Hero */}
            <section
              className="hero"
              id="home"
              aria-labelledby="hero-title"
            >
              <div className="hero-grid container">
                <div className="hero-copy">
                  <div className="eyebrow">
                    <span
                      className="status-dot"
                      aria-hidden="true"
                    />

                    <span>
                      Creator workflow · Phase 1
                    </span>
                  </div>

                  <h1 id="hero-title">
                    From idea to published content,
                    <span> in one flow.</span>
                  </h1>

                  <p className="hero-text">
                    A creator workspace designed to
                    connect discovery, ideas, creation,
                    publishing, and learning in one flow.
                  </p>

                  <div className="hero-actions">
                    <button
                      className="primary-button"
                      type="button"
                      onClick={openWorkspace}
                    >
                      Explore FlowPost
                      <span aria-hidden="true">
                        →
                      </span>
                    </button>

                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() =>
                        navigateTo("how-it-works")
                      }
                    >
                      See how it works
                    </button>
                  </div>

                  <div
                    className="trust-row"
                    aria-label="FlowPost product highlights"
                  >
                    <span>
                      Free-first foundation
                    </span>

                    <span
                      className="trust-separator"
                      aria-hidden="true"
                    >
                      •
                    </span>

                    <span>
                      Simple workflow
                    </span>

                    <span
                      className="trust-separator"
                      aria-hidden="true"
                    >
                      •
                    </span>

                    <span>
                      Creator focused
                    </span>
                  </div>
                </div>

                {/* Product Preview */}
                <div
                  className="hero-dashboard"
                  aria-label="Static FlowPost creator workspace preview"
                >
                  <div className="dashboard-window">
                    <div className="window-bar">
                      <div
                        className="window-dots"
                        aria-hidden="true"
                      >
                        <span />
                        <span />
                        <span />
                      </div>

                      <span className="window-title">
                        FlowPost Workspace
                      </span>

                      <span className="window-status">
                        Preview
                      </span>
                    </div>

                    <div className="dashboard-content">
                      <aside
                        className="mini-sidebar"
                        aria-hidden="true"
                      >
                        <div className="mini-logo">
                          F
                        </div>

                        <div className="mini-nav active">
                          ⌂
                        </div>

                        <div className="mini-nav">
                          ◫
                        </div>

                        <div className="mini-nav">
                          ◷
                        </div>

                        <div className="mini-nav">
                          ⚙
                        </div>
                      </aside>

                      <div className="mini-main">
                        <div className="mini-heading">
                          <div>
                            <small>
                              WORKSPACE
                            </small>

                            <h3>
                              Content overview
                            </h3>
                          </div>

                          <span className="mini-create">
                            + Create
                          </span>
                        </div>

                        <div className="mini-stats mini-stats-five">
                          {dashboardStats.map(
                            ([label, value]) => (
                              <div key={label}>
                                <small>
                                  {label}
                                </small>

                                <strong>
                                  {value}
                                </strong>
                              </div>
                            )
                          )}
                        </div>

                        <div className="mini-card">
                          <div className="mini-card-head">
                            <div>
                              <small>
                                TRENDING NOW
                              </small>

                              <strong>
                                Content opportunities
                              </strong>
                            </div>

                            <span className="badge">
                              Preview
                            </span>
                          </div>

                          <div className="platform-list trend-list">
                            {trends.map(
                              (
                                trend,
                                index
                              ) => (
                                <div
                                  className="platform-item"
                                  key={trend}
                                >
                                  <span
                                    className={`platform-icon icon-${index}`}
                                    aria-hidden="true"
                                  >
                                    {index + 1}
                                  </span>

                                  <span>
                                    {trend}
                                  </span>

                                  <span
                                    className="check"
                                    aria-hidden="true"
                                  >
                                    ↗
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        </div>

                        <div className="mini-progress next-up-card">
                          <div>
                            <small>
                              NEXT UP
                            </small>

                            <span>
                              Research → AI Video
                              Script → Review →
                              Productivity Reel
                            </span>
                          </div>

                          <div
                            className="progress-track"
                            aria-hidden="true"
                          >
                            <span />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className="hero-glow hero-glow-one"
                  aria-hidden="true"
                />

                <div
                  className="hero-glow hero-glow-two"
                  aria-hidden="true"
                />
              </div>
            </section>

            {/* Platforms */}
            <section
              className="platform-strip"
              id="platforms"
              aria-labelledby="platforms-title"
            >
              <div className="container">
                <div className="strip-copy">
                  <span className="section-label">
                    PLATFORM WORKFLOW
                  </span>

                  <p id="platforms-title">
                    Create once. Adapt everywhere.
                  </p>

                  <small>
                    Platform-native workflows are part
                    of the FlowPost product direction.
                  </small>
                </div>

                <div
                  className="platforms"
                  aria-label="Supported platform direction"
                >
                  {platforms.map((platform) => (
                    <span key={platform}>
                      <b aria-hidden="true">
                        {platform.charAt(0)}
                      </b>

                      {platform}
                    </span>
                  ))}

                  <span>
                    <b aria-hidden="true">+</b>
                    More over time
                  </span>
                </div>
              </div>
            </section>

            {/* Features */}
            <section
              className="section"
              id="features"
              aria-labelledby="features-title"
            >
              <div className="container">
                <div className="section-heading">
                  <span className="section-label">
                    FEATURES
                  </span>

                  <h2 id="features-title">
                    Everything you need to keep content
                    moving.
                  </h2>

                  <p>
                    FlowPost brings the major stages of
                    the creator workflow into one
                    connected workspace without making
                    the experience unnecessarily
                    complicated.
                  </p>
                </div>

                <div className="feature-grid">
                  {features.map((feature) => (
                    <article
                      className="feature-card"
                      key={feature.title}
                    >
                      <div className="feature-topline">
                        <span className="feature-number">
                          {feature.number}
                        </span>

                        <span
                          className="feature-line"
                          aria-hidden="true"
                        />
                      </div>

                      <h3>{feature.title}</h3>

                      <p>{feature.text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* Workflow */}
            <section
              className="workflow-section"
              id="how-it-works"
              aria-labelledby="workflow-title"
            >
              <div className="container workflow-grid">
                <div className="section-heading left">
                  <span className="section-label">
                    HOW IT WORKS
                  </span>

                  <h2 id="workflow-title">
                    From opportunity to learning,
                    in one flow.
                  </h2>

                  <p>
                    FlowPost is being developed around
                    five connected stages:
                    <strong>
                      {" "}
                      Discover, Develop, Create,
                      Publish, and Learn.
                    </strong>
                  </p>

                  <div
                    className="workflow-sequence"
                    aria-label="FlowPost five-stage workflow"
                  >
                    {workflowSteps.map(
                      (step, index) => (
                        <span
                          className="workflow-sequence-item"
                          key={step.title}
                        >
                          <span>
                            {step.title}
                          </span>

                          {index <
                            workflowSteps.length -
                              1 && (
                            <i aria-hidden="true">
                              →
                            </i>
                          )}
                        </span>
                      )
                    )}
                  </div>
                </div>

                <div className="steps">
                  {workflowSteps.map((step) => (
                    <article
                      className="step"
                      key={step.number}
                    >
                      <span aria-hidden="true">
                        {step.number}
                      </span>

                      <div>
                        <h3>{step.title}</h3>

                        <p>{step.text}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* CTA */}
            <section
              className="cta-section"
              id="get-started"
              aria-labelledby="cta-title"
            >
              <div className="container">
                <div className="cta-card">
                  <div>
                    <span className="section-label">
                      FLOWPOST
                    </span>

                    <h2 id="cta-title">
                      Ready to simplify your content
                      workflow?
                    </h2>

                    <p>
                      Start with a clean foundation
                      designed to grow into a complete
                      multi-platform creator workspace.
                    </p>
                  </div>

                  <button
                    className="primary-button"
                    type="button"
                    onClick={openWorkspace}
                  >
                    Explore the workflow
                    <span aria-hidden="true">
                      →
                    </span>
                  </button>
                </div>
              </div>
            </section>

            {/* FAQ */}
            <section
              className="faq-section"
              id="faq"
              aria-labelledby="faq-title"
            >
              <div className="container">
                <div className="section-heading">
                  <span className="section-label">
                    FAQ
                  </span>

                  <h2 id="faq-title">
                    Simple answers.
                  </h2>

                  <p>
                    A few basics about what FlowPost is,
                    what Phase 1 represents, and what
                    comes next.
                  </p>
                </div>

                <div className="faq-grid">
                  {faqs.map((faq) => (
                    <details key={faq.question}>
                      <summary>
                        <span>
                          {faq.question}
                        </span>

                        <span
                          className="faq-plus"
                          aria-hidden="true"
                        >
                          +
                        </span>
                      </summary>

                      <p>{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          </main>

          {/* Footer */}
          <footer className="site-footer">
            <div className="container footer-main">
              <div className="footer-brand">
                <button
                  className="brand"
                  type="button"
                  onClick={() =>
                    navigateTo("home")
                  }
                  aria-label="Go to FlowPost home"
                >
                  <span
                    className="brand-mark"
                    aria-hidden="true"
                  >
                    F
                  </span>

                  <span>FlowPost</span>
                </button>

                <p>
                  A creator workflow platform being
                  developed to connect discovery, ideas,
                  creation, publishing, and learning.
                </p>
              </div>

              <div className="footer-column">
                <h4>Product</h4>

                <button
                  type="button"
                  onClick={() =>
                    navigateTo("features")
                  }
                >
                  Features
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigateTo("how-it-works")
                  }
                >
                  How it works
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigateTo("platforms")
                  }
                >
                  Platforms
                </button>
              </div>

              <div className="footer-column">
                <h4>Company</h4>

                <button type="button">
                  About
                </button>

                <button type="button">
                  Contact
                </button>

                <button type="button">
                  Careers
                </button>
              </div>

              <div className="footer-column">
                <h4>Legal</h4>

                <button type="button">
                  Privacy Policy
                </button>

                <button type="button">
                  Terms of Service
                </button>

                <button type="button">
                  Cookie Policy
                </button>
              </div>
            </div>

            <div className="container footer-bottom">
              <span>
                © 2026 FlowPost. All rights reserved.
              </span>

              <div
                className="social-links"
                aria-label="Social media links"
              >
                <button
                  type="button"
                  aria-label="Facebook"
                >
                  f
                </button>

                <button
                  type="button"
                  aria-label="Instagram"
                >
                  ◎
                </button>

                <button
                  type="button"
                  aria-label="YouTube"
                >
                  ▶
                </button>

                <button
                  type="button"
                  aria-label="LinkedIn"
                >
                  in
                </button>
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}

export default App;
