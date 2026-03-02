export default function About() {
  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        <div className="container">
          <h1 style={styles.heroTitle}>About Wave</h1>
          <p style={styles.heroSub}>
            Making every journey comfortable, reliable, and affordable.
          </p>
        </div>
      </div>
      <div className="container" style={{ padding: "60px 24px" }}>
        <div style={styles.grid}>
          <div style={styles.content}>
            <h2 style={styles.sectionTitle}>Our Mission</h2>
            <p style={styles.text}>
              Wave was built to solve a simple problem — getting from point A to
              point B, reliably. Whether you're rushing to catch a flight,
              traveling between cities, or just need a comfortable ride across
              town, Wave connects you with verified drivers who care.
            </p>
            <p style={styles.text}>
              We operate across 15+ cities in India, with a focus on Odisha and
              Eastern India, offering airport transfers, city-to-city rides, and
              shared rides at fair, transparent prices.
            </p>

            <h2 style={{ ...styles.sectionTitle, marginTop: 40 }}>
              Safety First
            </h2>
            <p style={styles.text}>
              Every driver on Wave goes through a rigorous background
              verification process before they're allowed to take their first
              ride. We verify documents, check driving history, and conduct
              in-person interviews.
            </p>
            <div style={styles.safetyPoints}>
              {[
                "Background verified drivers",
                "Real-time trip tracking",
                "SOS emergency button",
                "Secure payment handling",
                "Ride sharing with contact",
              ].map((p) => (
                <div key={p} style={styles.safetyPoint}>
                  <div style={styles.checkDot}>✓</div>
                  <span>{p}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={styles.statsCol}>
            {[
              { n: "50K+", l: "Rides Completed" },
              { n: "4.8★", l: "Driver Rating" },
              { n: "500+", l: "Verified Drivers" },
              { n: "15+", l: "Cities" },
            ].map((s) => (
              <div key={s.l} style={styles.statCard}>
                <div style={styles.statNum}>{s.n}</div>
                <div style={styles.statLabel}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh" },
  hero: { background: "#0a0a0a", padding: "80px 0" },
  heroTitle: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: 48,
    color: "white",
    marginBottom: 16,
  },
  heroSub: { fontSize: 18, color: "rgba(255,255,255,0.6)", maxWidth: 500 },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 280px",
    gap: 60,
    alignItems: "start",
  },
  content: {},
  sectionTitle: {
    fontWeight: 800,
    fontSize: 24,
    marginBottom: 16,
    letterSpacing: "-0.3px",
  },
  text: {
    fontSize: 15,
    color: "var(--brand-gray)",
    lineHeight: 1.8,
    marginBottom: 16,
  },
  safetyPoints: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    marginTop: 16,
  },
  safetyPoint: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    fontSize: 14,
    fontWeight: 500,
  },
  checkDot: {
    width: 22,
    height: 22,
    background: "#ecfdf5",
    color: "#10b981",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 12,
    fontWeight: 700,
    flexShrink: 0,
  },
  statsCol: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    position: "sticky",
    top: 90,
  },
  statCard: {
    background: "white",
    border: "1.5px solid var(--brand-gray-border)",
    borderRadius: 14,
    padding: "24px",
    textAlign: "center",
    boxShadow: "var(--shadow-sm)",
  },
  statNum: {
    fontWeight: 800,
    fontSize: 32,
    letterSpacing: "-1px",
    marginBottom: 4,
  },
  statLabel: { fontSize: 13, color: "var(--brand-gray)" },
};
