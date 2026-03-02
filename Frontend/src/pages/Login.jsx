import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const ROLES = [
  {
    id: "customer",
    label: "Rider",
    emoji: "🧑",
    gradient: "linear-gradient(135deg, #1D4ED8, #3B82F6)",
  },
  {
    id: "driver",
    label: "Driver",
    emoji: "🚗",
    gradient: "linear-gradient(135deg, #065F46, #10B981)",
  },
  {
    id: "admin",
    label: "Admin",
    emoji: "⚙️",
    gradient: "linear-gradient(135deg, #4C1D95, #8B5CF6)",
  },
];

export default function Login() {
  const [role, setRole] = useState("customer");
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const currentRole = ROLES.find((r) => r.id === role);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      return setError("Please enter email and password.");
    }

    try {
      setLoading(true);

      // ✅ Dynamic endpoint selection
      const endpoint = role === "admin" ? "/admin/login" : "/auth/login";

      const response = await api.post(endpoint, {
        email: form.email,
        password: form.password,
      });

      if (response.data.success) {
        const { user, token } = response.data.data;

        localStorage.setItem("authToken", token);
        localStorage.setItem("token", token);

        await login(user, token);

        // 🔥 Role-based redirect
        if (user.accountType === "admin") {
          navigate("/admin/dashboard", { replace: true });
        } else if (user.accountType === "driver") {
          navigate("/driver/dashboard", { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      } else {
        setError(response.data.message || "Login failed.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex font-sans bg-black">
      {/* LEFT IMAGE SIDE */}
      <div
        className="hidden lg:flex flex-1 bg-cover bg-center relative"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1502877338535-766e1452684a')",
        }}
      >
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <h2 className="text-white text-4xl font-bold">
            {currentRole.emoji} {currentRole.label} Login
          </h2>
        </div>
      </div>

      {/* RIGHT FORM SIDE */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div
          className="w-full max-w-md bg-[#111118] border border-white/10 
          rounded-3xl p-10 shadow-2xl"
        >
          <h2 className="text-3xl font-bold text-white mb-2">
            Welcome Back 🚗
          </h2>
          <p className="text-gray-400 mb-6">Login to continue your journey</p>

          {/* ROLE SELECTOR */}
          <div className="flex gap-3 mb-6">
            {ROLES.map((r) => (
              <button
                key={r.id}
                onClick={() => setRole(r.id)}
                className={`flex-1 py-2 rounded-xl text-sm font-semibold transition 
                ${role === r.id ? "text-white" : "text-gray-400 bg-[#1A1A25]"}`}
                style={role === r.id ? { background: r.gradient } : {}}
              >
                {r.emoji} {r.label}
              </button>
            ))}
          </div>

          {error && (
            <div
              className="bg-red-500/10 border border-red-500/30 
            text-red-400 p-3 rounded-xl text-sm mb-4"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={update("email")}
              className="w-full bg-[#1A1A25] border border-white/10 
              text-white rounded-xl px-4 py-3 outline-none focus:border-blue-500"
            />

            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={update("password")}
              className="w-full bg-[#1A1A25] border border-white/10 
              text-white rounded-xl px-4 py-3 outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-white 
              transition transform hover:scale-[1.02]"
              style={{ background: currentRole.gradient }}
            >
              {loading ? "Signing In..." : `Login as ${currentRole.label}`}
            </button>
          </form>

          {/* SIGNUP REDIRECT */}
          <div className="mt-6 text-center text-gray-400 text-sm">
            Don’t have an account?{" "}
            <button
              onClick={() => navigate("/signup")}
              className="text-blue-500 font-semibold"
            >
              Sign up →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
