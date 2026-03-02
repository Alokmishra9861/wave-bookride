// src/driver/DriverDashboard.jsx
import React from "react";
import { useAuth } from "../context/AuthContext";
import { LogOut, Car, DollarSign, Clock } from "lucide-react";

export default function DriverDashboard() {
  const { user, logout } = useAuth();

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0F", color: "#fff", padding: "24px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "40px",
          }}
        >
          <div>
            <h1 style={{ fontSize: "32px", fontWeight: "bold", margin: "0" }}>
              Driver Dashboard
            </h1>
            <p style={{ color: "#888", margin: "8px 0 0 0" }}>
              Welcome, {user?.name || "Driver"}
            </p>
          </div>
          <button
            onClick={logout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 16px",
              background: "#EF4444",
              border: "none",
              borderRadius: "8px",
              color: "#fff",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        {/* Stats Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "16px",
            marginBottom: "40px",
          }}
        >
          {[
            { icon: Car, label: "Active Rides", value: "0", color: "#3B82F6" },
            { icon: DollarSign, label: "Today Earnings", value: "$0", color: "#10B981" },
            { icon: Clock, label: "Hours Online", value: "0", color: "#F59E0B" },
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                style={{
                  background: "#111118",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "12px",
                  padding: "24px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "12px",
                  }}
                >
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      background: `${stat.color}20`,
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={20} color={stat.color} />
                  </div>
                  <p style={{ color: "#888", margin: "0", fontSize: "12px" }}>
                    {stat.label}
                  </p>
                </div>
                <p style={{ fontSize: "28px", fontWeight: "bold", margin: "0" }}>
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Content Area */}
        <div
          style={{
            background: "#111118",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "12px",
            padding: "32px",
            textAlign: "center",
          }}
        >
          <h2 style={{ fontSize: "20px", margin: "0 0 12px 0" }}>
            Welcome to Your Driver Dashboard
          </h2>
          <p style={{ color: "#888", margin: "0" }}>
            Features coming soon. Start accepting rides to begin earning.
          </p>

          {/* Debug Info */}
          <div
            style={{
              marginTop: "24px",
              padding: "16px",
              background: "#1A1A25",
              borderRadius: "8px",
              textAlign: "left",
              fontSize: "12px",
            }}
          >
            <p style={{ margin: "0 0 8px 0", color: "#888" }}>
              <strong>User Info:</strong>
            </p>
            <p style={{ margin: "0", color: "#ccc" }}>
              Email: {user?.email}
            </p>
            <p style={{ margin: "0", color: "#ccc" }}>
              Role: {user?.accountType || "N/A"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
