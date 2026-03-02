import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Navigation, Users, ChevronDown } from "lucide-react";
import { useBooking } from "../context/BookingContext";
// import { AIRPORTS } from "../../utils/fareCalculator";

export default function PrebookForm({ mode = "city" }) {
  // mode: 'city' | 'airport' | 'shared'
  const { booking, updateBooking } = useBooking();
  const navigate = useNavigate();

  const handleSearch = () => {
    if (!booking.pickup) return;
    updateBooking({ type: "scheduled" });
    navigate("/fare-results");
  };

  return (
    <div style={styles.wrap}>
      <h2 style={styles.title}>
        {mode === "city" && "Book City to City Ride"}
        {mode === "airport" && "Airport Transfer"}
        {mode === "shared" && "Shared Ride Booking"}
      </h2>
      <p style={styles.subtitle}>
        {mode === "city" && "Schedule your intercity journey in advance."}
        {mode === "airport" && "Reliable home ↔ airport transfers."}
        {mode === "shared" && "Share your ride and split the fare."}
      </p>

      <div style={styles.form}>
        <label style={styles.label}>Pickup Address</label>
        <div style={styles.inputWrap}>
          <Navigation
            size={16}
            style={{ color: "var(--brand-gray)", flexShrink: 0 }}
          />
          <input
            style={styles.input}
            placeholder="Enter pickup address"
            value={booking.pickup}
            onChange={(e) => updateBooking({ pickup: e.target.value })}
          />
        </div>

        {mode === "airport" ? (
          <>
            <label style={styles.label}>Airport</label>
            <div style={styles.selectWrap}>
              <select
                style={styles.select}
                value={booking.dropAirport}
                onChange={(e) => updateBooking({ dropAirport: e.target.value })}
              >
                <option value="">Select Airport</option>
                {AIRPORTS.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                style={{
                  position: "absolute",
                  right: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--brand-gray)",
                  pointerEvents: "none",
                }}
              />
            </div>
          </>
        ) : (
          <>
            <label style={styles.label}>Drop Address</label>
            <div style={styles.inputWrap}>
              <MapPin
                size={16}
                style={{ color: "var(--brand-gray)", flexShrink: 0 }}
              />
              <input
                style={styles.input}
                placeholder="Enter drop address"
                value={booking.drop}
                onChange={(e) => updateBooking({ drop: e.target.value })}
              />
            </div>
          </>
        )}

        <div style={styles.row}>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Date</label>
            <input
              type="date"
              style={styles.inputField}
              value={booking.date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => updateBooking({ date: e.target.value })}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Time</label>
            <input
              type="time"
              style={styles.inputField}
              value={booking.time}
              onChange={(e) => updateBooking({ time: e.target.value })}
            />
          </div>
        </div>

        {mode === "shared" && (
          <>
            <label style={styles.label}>Passengers</label>
            <div style={styles.inputWrap}>
              <Users size={16} style={{ color: "var(--brand-gray)" }} />
              <select
                style={{ ...styles.input, background: "transparent" }}
                value={booking.passengers}
                onChange={(e) =>
                  updateBooking({ passengers: Number(e.target.value) })
                }
              >
                {[1, 2, 3].map((n) => (
                  <option key={n} value={n}>
                    {n} passenger{n > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <button style={styles.btn} onClick={handleSearch}>
          Search Available Rides
        </button>
      </div>
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 560, margin: "0 auto" },
  title: {
    fontSize: 28,
    fontWeight: 800,
    letterSpacing: "-0.5px",
    marginBottom: 8,
  },
  subtitle: { color: "var(--brand-gray)", fontSize: 15, marginBottom: 32 },
  form: { display: "flex", flexDirection: "column", gap: 14 },
  label: {
    fontSize: 12,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: "var(--brand-gray)",
    display: "block",
    marginBottom: 6,
  },
  inputWrap: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    border: "1.5px solid var(--brand-gray-border)",
    borderRadius: 10,
    padding: "12px 16px",
    background: "white",
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "var(--brand-black)",
    background: "transparent",
  },
  selectWrap: { position: "relative" },
  select: {
    width: "100%",
    appearance: "none",
    border: "1.5px solid var(--brand-gray-border)",
    borderRadius: 10,
    padding: "12px 40px 12px 16px",
    fontSize: 14,
    color: "var(--brand-black)",
    background: "white",
    cursor: "pointer",
  },
  row: { display: "flex", gap: 12 },
  inputField: {
    width: "100%",
    border: "1.5px solid var(--brand-gray-border)",
    borderRadius: 10,
    padding: "12px 14px",
    fontSize: 14,
    color: "var(--brand-black)",
    background: "white",
  },
  btn: {
    background: "var(--brand-black)",
    color: "white",
    fontWeight: 700,
    fontSize: 15,
    padding: "14px",
    borderRadius: 10,
    marginTop: 8,
    transition: "opacity 0.2s",
  },
};
