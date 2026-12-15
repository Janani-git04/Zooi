
function Analytics({ bugs }) {
  const total = bugs.length;

  const statuses = [
    { name: "Open", color: "#f59e0b" },
    { name: "In Progress", color: "#60a5fa" },
    { name: "Resolved", color: "#34d399" },
  ];

  const severities = [
    { name: "Critical", color: "#ef4444" },
    { name: "High", color: "#f97316" },
    { name: "Medium", color: "#a78bfa" },
    { name: "Low", color: "#34d399" },
  ];

  const count = (field, value) =>
    bugs.filter((bug) => bug[field] === value).length;

  return (
    <div className="analytics-page">
      <div className="analytics-intro">
        <div>
          <p className="eyebrow">WORKSPACE INSIGHTS</p>
          <h2>Project Analytics</h2>
          <p>Understand your team's bug reports and progress.</p>
        </div>
        <div className="analytics-total">
          <span>Total Reports</span>
          <strong>{total}</strong>
        </div>
      </div>

      <div className="analytics-cards">
        {statuses.map((item) => (
          <div className="analytics-card" key={item.name}>
            <span>{item.name} Issues</span>
            <h2>{count("status", item.name)}</h2>
            <div className="analytics-track">
              <div
                style={{
                  width: `${total ? (count("status", item.name) / total) * 100 : 0}%`,
                  background: item.color,
                }}
              />
            </div>
            <small>
              {total ? Math.round((count("status", item.name) / total) * 100) : 0}% of all reports
            </small>
          </div>
        ))}
      </div>

      <div className="analytics-panels">
        <div className="analytics-panel">
          <h3>Bug Status Overview</h3>
          <p>Distribution of reported issues</p>

          {statuses.map((item) => (
            <div className="analytics-row" key={item.name}>
              <div>
                <span className="analytics-dot" style={{ background: item.color }} />
                {item.name}
              </div>
              <strong>{count("status", item.name)}</strong>
            </div>
          ))}
        </div>

        <div className="analytics-panel">
          <h3>Severity Breakdown</h3>
          <p>Issues grouped by severity level</p>

          {severities.map((item) => (
            <div className="severity-row" key={item.name}>
              <div className="severity-label">
                <span>{item.name}</span>
                <strong>{count("severity", item.name)}</strong>
              </div>
              <div className="analytics-track">
                <div
                  style={{
                    width: `${total ? (count("severity", item.name) / total) * 100 : 0}%`,
                    background: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Analytics;
