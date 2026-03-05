import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ChevronRight, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const ROLES = [
  {
    id: "customer",
    label: "Rider",
    icon: "🧑",
    endpoint: "/auth/login",
    accent: "#2563EB",
    accentBg: "#EFF6FF",
    accentText: "#1D4ED8",
    sendAccountType: true,
  },
  {
    id: "driver",
    label: "Driver",
    icon: "🚗",
    endpoint: "/auth/login",
    accent: "#059669",
    accentBg: "#ECFDF5",
    accentText: "#047857",
    sendAccountType: true,
  },
  {
    id: "admin",
    label: "Admin",
    icon: "⚙️",
    endpoint: "/admin/login",
    accent: "#7C3AED",
    accentBg: "#F5F3FF",
    accentText: "#6D28D9",
    sendAccountType: false,
  },
];

export default function Login() {
  const [role, setRole] = useState("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  const currentRole = ROLES.find((r) => r.id === role);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) return setError("Email address is required.");
    if (!password) return setError("Password is required.");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim()))
      return setError("Please enter a valid email address.");

    try {
      setLoading(true);

      // /auth/login requires accountType in body; /admin/login does not
      const body = currentRole.sendAccountType
        ? { email: email.trim().toLowerCase(), password, accountType: role }
        : { email: email.trim().toLowerCase(), password };

      const res = await api.post(currentRole.endpoint, body);

      if (!res.data?.success) {
        setError(res.data?.message || "Login failed. Please try again.");
        return;
      }

      const { user, token } = res.data.data;

      // Update AuthContext (stores user, clears stale tokens)
      login(user);

      // Re-store token AFTER login() clears it — axios interceptor reads it
      if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("authToken", token);
      }

      // Role-based redirect
      const accountType = user.accountType || role;
      if (accountType === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (accountType === "driver") {
        navigate("/driver/dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(msg || "Something went wrong. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex font-sans bg-white">
      {/* LEFT — Hero */}
      <div className="hidden lg:flex w-[52%] relative overflow-hidden bg-gray-950 flex-col justify-between">
        <img
          src="https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1400&q=85&auto=format&fit=crop"
          alt="Wave ride"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-gray-950/80 via-gray-900/60 to-gray-950/90" />

        {/* Brand */}
        <div className="relative z-10 p-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-lg">🌊</span>
            </div>
            <span className="text-white text-xl font-bold tracking-tight">Wave</span>
          </div>
        </div>

        {/* Hero copy */}
        <div className="relative z-10 px-12 pb-4">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-white/80 text-sm font-medium">Available 24/7</span>
          </div>
          <h1 className="text-5xl font-extrabold text-white leading-tight tracking-tight mb-4">
            Your ride,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">
              your rules.
            </span>
          </h1>
          <p className="text-gray-300 text-lg leading-relaxed max-w-sm">
            Book instantly, pre-schedule in advance, or share the fare — all in one place.
          </p>
        </div>

        {/* Stats */}
        <div className="relative z-10 p-10 grid grid-cols-3 gap-4 border-t border-white/10">
          {[
            { value: "50K+", label: "Happy riders" },
            { value: "1,200+", label: "Active drivers" },
            { value: "4.9 ★", label: "App rating" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-gray-400 text-xs mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-gray-50">
        <div className="w-full max-w-md">

          {/* Mobile brand */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-gray-950 rounded-xl flex items-center justify-center">
              <span className="text-base">🌊</span>
            </div>
            <span className="text-gray-900 text-lg font-bold">Wave</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Welcome back</h2>
            <p className="text-gray-500 mt-1.5">Sign in to continue your journey.</p>
          </div>

          {/* Role tabs */}
          <div className="flex gap-2 mb-8 p-1 bg-gray-100 rounded-2xl">
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => { setRole(r.id); setError(""); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  role === r.id
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <span>{r.icon}</span>
                <span>{r.label}</span>
              </button>
            ))}
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            {/* Role accent bar */}
            <div
              className="h-1 rounded-full mb-6 transition-all duration-300"
              style={{ background: currentRole.accent }}
            />

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl p-3.5 mb-5">
                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-600 leading-snug">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPwd ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 accent-gray-900"
                  />
                  <span className="text-sm text-gray-600">Remember me</span>
                </label>
                <button
                  type="button"
                  className="text-sm font-medium transition-colors"
                  style={{ color: currentRole.accentText }}
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-white font-semibold text-sm transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                style={{ background: currentRole.accent }}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in as {currentRole.label}
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Sign up link — hidden for admin */}
          {role !== "admin" && (
            <p className="mt-6 text-center text-sm text-gray-500">
              Don&apos;t have an account?{" "}
              <Link
                to="/signup"
                className="font-semibold transition-colors"
                style={{ color: currentRole.accentText }}
              >
                Create one free →
              </Link>
            </p>
          )}

          {/* Role hint */}
          <p className="mt-3 text-center text-xs text-gray-400">
            Signing in as{" "}
            <span className="font-semibold" style={{ color: currentRole.accentText }}>
              {currentRole.icon} {currentRole.label}
            </span>
            {" — wrong role? "}
            <button
              type="button"
              onClick={() =>
                setRole(
                  role === "customer" ? "driver" : role === "driver" ? "admin" : "customer"
                )
              }
              className="underline"
            >
              Switch
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}