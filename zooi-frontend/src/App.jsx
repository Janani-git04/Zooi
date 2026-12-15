
import BugReports from "./BugReports";
import Auth from "./Auth";
import Analytics from "./Analytics";
import AIAssistant from "./AIAssistant";
import { useEffect, useState } from "react";
import "./App.css";
import { getAllBugs, createBug } from "./services/bugService";

const API_BASE_URL = "https://zooi-production.up.railway.app/api";

const initialBugs = [
  { id: "BUG-001", title: "Login page crashes on submission", project: "Authentication", severity: "Critical", status: "Open" },
  { id: "BUG-002", title: "Dashboard loading takes too long", project: "Dashboard", severity: "High", status: "In Progress" },
  { id: "BUG-003", title: "Profile image not updating", project: "User Profile", severity: "Medium", status: "Open" },
  { id: "BUG-004", title: "Incorrect date format displayed", project: "Settings", severity: "Low", status: "Resolved" },
  { id: "BUG-005", title: "Password reset email not received", project: "Authentication", severity: "High", status: "In Progress" },
];

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      setCurrentUser(null);
      setShowUserMenu(false);
      localStorage.removeItem("zooiProfileName");
      localStorage.removeItem("zooiProfileEmail");
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to logout. Please try again.");
    }
  };

  useEffect(() => {
    fetch(`${API_BASE_URL}/auth/me`, {
      credentials: "include",
    })
      .then((response) => {
        if (!response.ok) return null;
        return response.json();
      })
      .then((user) => {
        if (user) {
          setCurrentUser(user);
        }
      })
      .catch((error) => {
        console.error("Session check failed:", error);
      })
      .finally(() => {
        setAuthChecked(true);
      });
  }, []);

  const [bugs, setBugs] = useState([]);

  useEffect(() => {
    if (!currentUser) {
      setBugs([]);
      return;
    }

    async function loadBugs() {
      try {
        const data = await getAllBugs();

        const formattedBugs = data.map((bug) => {
          const severity = bug.severity
            ? bug.severity.charAt(0).toUpperCase() +
              bug.severity.slice(1).toLowerCase()
            : "Low";

          const statusMap = {
            OPEN: "Open",
            "IN PROGRESS": "In Progress",
            IN_PROGRESS: "In Progress",
            RESOLVED: "Resolved",
          };

          return {
            ...bug,
            databaseId: bug.id,
            id: `BUG-${String(bug.id).padStart(3, "0")}`,
            severity,
            status:
              statusMap[String(bug.status || "OPEN").toUpperCase()] ||
              bug.status,
            project: bug.project || "General",
            category: bug.category || "Other",
            priority: bug.priority || severity,
          };
        });

        setBugs(formattedBugs);
      } catch (error) {
        console.error("Error loading bugs:", error);
      }
    }

    loadBugs();
  }, [currentUser]);

  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [activeUserModal, setActiveUserModal] = useState("");

  const [profileName, setProfileName] = useState(
    () => localStorage.getItem("zooiProfileName") || "Workspace Admin"
  );

  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name);
      localStorage.setItem("zooiProfileName", currentUser.name);
    }
  }, [currentUser]);

  const [profileEmail, setProfileEmail] = useState(
    () => localStorage.getItem("zooiProfileEmail") || "admin@zooi.com"
  );

  useEffect(() => {
    if (currentUser) {
      setProfileEmail(currentUser.email);
      localStorage.setItem("zooiProfileEmail", currentUser.email);
    }
  }, [currentUser]);

  const [workspaceName, setWorkspaceName] = useState(
    () => localStorage.getItem("zooiWorkspaceName") || "Zooi Workspace"
  );

  const [title, setTitle] = useState("");
  const [project, setProject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Frontend");
  const [severity, setSeverity] = useState("Medium");
  const [priority, setPriority] = useState("Medium");
  const [attachment, setAttachment] = useState(null);

  const filteredBugs = bugs.filter((bug) => {
    const matchesSearch =
      bug.title.toLowerCase().includes(search.toLowerCase()) ||
      bug.id.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      activeFilter === "All" || bug.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  const addBug = async (e) => {
    e.preventDefault();

    const newBug = {
      title,
      project,
      description,
      category,
      severity,
      priority,
      status: "Open",
    };

    try {
      const savedBug = await createBug(newBug);

      const formattedBug = {
        ...savedBug,
        databaseId: savedBug.id,
        id: `BUG-${String(savedBug.id).padStart(3, "0")}`,
        status: "Open",
        attachmentName: attachment ? attachment.name : "",
      };

      setBugs((previousBugs) => [formattedBug, ...previousBugs]);

      setTitle("");
      setProject("");
      setDescription("");
      setCategory("Frontend");
      setSeverity("Medium");
      setPriority("Medium");
      setAttachment(null);

      setShowForm(false);
      setShowSuccess(true);
    } catch (error) {
      console.error("Error saving bug:", error);
      alert("Unable to save bug report. Please try again.");
    }
  };

  const openBugs = bugs.filter((b) => b.status === "Open").length;
  const progressBugs = bugs.filter((b) => b.status === "In Progress").length;
  const resolvedBugs = bugs.filter((b) => b.status === "Resolved").length;
  const criticalBugs = bugs.filter((b) => b.severity === "Critical").length;

  if (!authChecked) {
    return <div>Loading Zooi...</div>;
  }

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">Z</div>
          <span>Zooi<span className="brand-dot">.</span></span>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav className="navigation">
          {[
            ["▦", "Dashboard"],
            ["◈", "Bug Reports"],
            ["▥", "Analytics"],
            ["✧", "AI Assistant"],
          ].map(([icon, page]) => (
            <button
              key={page}
              className={`nav-link ${activePage === page ? "active" : ""}`}
              onClick={() => setActivePage(page)}
            >
              {icon} <span>{page}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-avatar">
            {profileName.charAt(0).toUpperCase()}
          </div>

          <div className="user-info">
            <strong>{profileName}</strong>
            <span>Administrator</span>
          </div>

          <button
            className="user-menu"
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            •••
          </button>
        </div>

        {showUserMenu && (
          <div className="user-dropdown">
            <button onClick={() => {
              setActiveUserModal("profile");
              setShowUserMenu(false);
            }}>
              My Profile
            </button>

            <button onClick={() => {
              setActiveUserModal("settings");
              setShowUserMenu(false);
            }}>
              Workspace Settings
            </button>

            <button onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <p className="breadcrumb">{workspaceName} / {activePage}</p>
            <h1>{activePage}</h1>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <>
            <section className="welcome">
              <div>
                <p className="eyebrow">YOUR DEVELOPMENT WORKSPACE</p>
                <h2>Welcome back, Developer <span>✦</span></h2>
                <p>Here's what's happening with your bugs today.</p>
              </div>
              <div className="welcome-decoration">Z.</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Bugs</span>
                  <span className="stat-icon purple">◈</span>
                </div>
                <h2>{bugs.length}</h2>
                <p>All reported issues</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Open Issues</span>
                  <span className="stat-icon orange">◷</span>
                </div>
                <h2>{openBugs}</h2>
                <p>Awaiting attention</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>In Progress</span>
                  <span className="stat-icon blue">↗</span>
                </div>
                <h2>{progressBugs}</h2>
                <p>Currently being fixed</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Resolved</span>
                  <span className="stat-icon green">✓</span>
                </div>
                <h2>{resolvedBugs}</h2>
                <p>Successfully resolved</p>
              </div>
            </section>

            <section className="content-grid">
              <div className="bugs-panel" id="bugs">
                <div className="panel-header">
                  <div>
                    <h3>Recent Bug Reports</h3>
                    <p>Monitor and manage reported issues.</p>
                  </div>

                  <input
                    className="search-input"
                    placeholder="Search bugs..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className="filters">
                  {["All", "Open", "In Progress", "Resolved"].map((filter) => (
                    <button
                      key={filter}
                      className={activeFilter === filter ? "filter active-filter" : "filter"}
                      onClick={() => setActiveFilter(filter)}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>ISSUE</th>
                        <th>PROJECT</th>
                        <th>SEVERITY</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredBugs.map((bug) => (
                        <tr key={bug.id}>
                          <td>
                            <strong>{bug.title}</strong>
                            <span className="bug-id">{bug.id}</span>
                          </td>
                          <td>{bug.project}</td>
                          <td>
                            <span className={`severity ${bug.severity.toLowerCase()}`}>
                              {bug.severity}
                            </span>
                          </td>
                          <td>
                            <span className={`status ${bug.status.toLowerCase().replace(" ", "-")}`}>
                              {bug.status}
                            </span>
                          </td>
                        </tr>
                      ))}

                      {filteredBugs.length === 0 && (
                        <tr>
                          <td colSpan="4" className="empty-state">No bugs found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <aside className="right-column">
                <div className="ai-card" id="ai">
                  <div className="ai-symbol">✧</div>
                  <p className="eyebrow">POWERED BY AI</p>
                  <h3>Meet your AI Assistant</h3>
                  <p>Get intelligent bug analysis, possible causes and suggested solutions.</p>
                  <button
                    className="ai-button"
                    onClick={() => alert("AI analysis will be connected to the OpenAI API in a later development phase.")}
                  >
                    Explore AI Analysis ↗
                  </button>
                  <span className="ai-note">AI integration coming in Phase 6</span>
                </div>

                <div className="priority-card" id="analytics">
                  <h3>Priority Overview</h3>
                  <p>Critical issues requiring attention</p>
                  <div className="priority-number">{criticalBugs}</div>
                  <div className="priority-label">Critical bugs</div>
                  <div className="priority-bar">
                    <span style={{ width: `${bugs.length ? (criticalBugs / bugs.length) * 100 : 0}%` }} />
                  </div>
                  <p className="priority-foot">Based on current bug reports</p>
                </div>
              </aside>
            </section>
          </>
        )}

        {activePage === "Bug Reports" && (
          <BugReports
            bugs={bugs}
            setBugs={setBugs}
            setShowForm={setShowForm}
          />
        )}

        {activePage === "Analytics" && (
          <Analytics bugs={bugs} />
        )}

        {activePage === "AI Assistant" && (
          <AIAssistant bugs={bugs} />
        )}

        {showForm && (
          <div className="modal-backdrop">
            <form className="bug-form" onSubmit={addBug}>
              <div className="form-heading">
                <div>
                  <h3>Report a Bug</h3>
                  <p>Help us understand and resolve the issue.</p>
                </div>

                <button
                  type="button"
                  className="close-button"
                  onClick={() => setShowForm(false)}
                >
                  ×
                </button>
              </div>

              <label>Issue title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Briefly describe the issue"
              />

              <label>Description</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What happened? Include steps to reproduce the issue..."
                rows="4"
              />

              <label>Project</label>
              <input
                required
                value={project}
                onChange={(e) => setProject(e.target.value)}
                placeholder="Enter project name"
              />

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option>Frontend</option>
                    <option>Backend</option>
                    <option>UI/UX</option>
                    <option>Database</option>
                    <option>API</option>
                    <option>Performance</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </div>
              </div>

              <label>Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Urgent</option>
              </select>

              <label>Attachments</label>
              <div className="attachment-area">
                <input
                  type="file"
                  accept="image/*,.pdf,.txt,.log"
                  onChange={(e) => setAttachment(e.target.files[0] || null)}
                />

                <p>Attach screenshots or files to help explain the issue.</p>

                {attachment && (
                  <span className="attachment-name">
                    Selected: {attachment.name}
                  </span>
                )}
              </div>

              <button
                className="primary-button submit-button"
                type="submit"
              >
                Submit Bug Report
              </button>
            </form>
          </div>
        )}

        {showSuccess && (
          <div className="modal-backdrop">
            <div className="success-modal">
              <div className="success-icon">✓</div>
              <h2>Report Submitted!</h2>
              <p>Your bug report has been successfully submitted.</p>
              <span className="success-status">Status: Open</span>
              <p className="success-note">
                Your issue is now in the Bug Reports section.
              </p>
              <button
                className="primary-button submit-button"
                onClick={() => {
                  setShowSuccess(false);
                  setActivePage("Bug Reports");
                }}
              >
                View Bug Reports
              </button>
            </div>
          </div>
        )}

        {activeUserModal && (
          <div className="modal-backdrop">
            <div className="user-settings-modal">
              <div className="form-heading">
                <div>
                  <h3>
                    {activeUserModal === "profile"
                      ? "My Profile"
                      : "Workspace Settings"}
                  </h3>
                  <p>
                    {activeUserModal === "profile"
                      ? "Manage your administrator details."
                      : "Customize your workspace."}
                  </p>
                </div>

                <button
                  className="close-button"
                  onClick={() => setActiveUserModal("")}
                >
                  ×
                </button>
              </div>

              {activeUserModal === "profile" && (
                <>
                  <label>Administrator Name</label>
                  <input
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Enter your name"
                  />

                  <label>Email Address</label>
                  <input
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    placeholder="Enter your email"
                  />
                </>
              )}

              {activeUserModal === "settings" && (
                <>
                  <label>Workspace Name</label>
                  <input
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                    placeholder="Enter workspace name"
                  />
                </>
              )}

              <div className="user-modal-actions">
                <button
                  className="secondary-button"
                  onClick={() => setActiveUserModal("")}
                >
                  Cancel
                </button>

                <button
                  className="primary-button"
                  onClick={() => {
                    localStorage.setItem("zooiProfileName", profileName);
                    localStorage.setItem("zooiProfileEmail", profileEmail);
                    localStorage.setItem("zooiWorkspaceName", workspaceName);
                    setActiveUserModal("");
                  }}
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
