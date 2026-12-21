export default function ServiceBreakdown({ services = [] }) {
  if (!services.length) return null;

  const maxCount = Math.max(...services.map((s) => s.count), 1);

  return (
    <section className="breakdown-card" aria-label="Incidents by service">
      <div className="breakdown-header">
        <h2>Incidents by Service</h2>
        <span>Top {services.length}</span>
      </div>
      <div className="breakdown-list">
        {services.map(({ service, count }) => (
          <div key={service} className="breakdown-row">
            <span className="service-tag">{service}</span>
            <div className="breakdown-track">
              <div
                className="breakdown-fill"
                style={{ width: `${(count / maxCount) * 100}%` }}
              />
            </div>
            <span className="breakdown-count">{count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}