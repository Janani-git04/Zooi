import {
  deleteBug as deleteBugFromBackend,
  updateBugStatus,
} from "./services/bugService";
import React, { useState } from "react";

function BugReports({ bugs, setBugs, setShowForm }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredBugs = bugs.filter((bug) => {
    const matchesSearch =
      bug.title.toLowerCase().includes(search.toLowerCase()) ||
      bug.id.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || bug.status === filter;

    return matchesSearch && matchesFilter;
  });

  const deleteBug = async (id) => {
  if (window.confirm("Are you sure you want to delete this bug?")) {
    try {
      const bugToDelete = bugs.find((bug) => bug.id === id);

      await deleteBugFromBackend(bugToDelete.databaseId);

      setBugs((previousBugs) =>
        previousBugs.filter((bug) => bug.id !== id)
      );

    } catch (error) {
      console.error("Error deleting bug:", error);
      alert("Unable to delete bug. Please try again.");
    }
  }
};

  const updateStatus = async (id, status) => {
  try {
    const bugToUpdate = bugs.find((bug) => bug.id === id);

    await updateBugStatus(bugToUpdate.databaseId, status);

    setBugs((previousBugs) =>
      previousBugs.map((bug) =>
        bug.id === id ? { ...bug, status } : bug
      )
    );
  } catch (error) {
    console.error("Error updating bug status:", error);
    alert("Unable to update bug status. Please try again.");
  }
};

  return (
    <section className="bug-page">
      <div className="bug-page-heading">
        <div>
          <h2>All Bug Reports</h2>
          <p>Track, organize and manage your software issues.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm(true)}>
          + Report a Bug
        </button>
      </div>

      <div className="stats-grid">
        {[
          ["Total Reports", bugs.length],
          ["Open", bugs.filter(b => b.status === "Open").length],
          ["In Progress", bugs.filter(b => b.status === "In Progress").length],
          ["Resolved", bugs.filter(b => b.status === "Resolved").length],
        ].map(([label, value]) => (
          <div className="stat-card" key={label}>
            <div className="stat-top">{label}</div>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      <div className="bugs-panel">
        <div className="panel-header">
          <div>
            <h3>Bug Repository</h3>
            <p>All reported software issues.</p>
          </div>

          <input
            className="search-input"
            placeholder="Search bugs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filters">
          {["All", "Open", "In Progress", "Resolved"].map((item) => (
            <button
              key={item}
              className={filter === item ? "filter active-filter" : "filter"}
              onClick={() => setFilter(item)}
            >
              {item}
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
                <th>ACTIONS</th>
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
                    <select
                      className="status-select"
                      value={bug.status}
                      onChange={(e) => updateStatus(bug.id, e.target.value)}
                    >
                      <option>Open</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                    </select>
                  </td>
                  <td>
                    <button className="delete-button" onClick={() => deleteBug(bug.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredBugs.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-state">No bugs found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default BugReports;
