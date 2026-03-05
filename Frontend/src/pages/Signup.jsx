import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import logo from "../assets/logo.png";

// Only customer and driver can self-register (admin cannot)
const ROLES = [
  {
    id: "customer",
    label: "Rider",
    icon: "🧑",
    accent: "#2563EB",
    accentText: "#1D4ED8",
    description: "Book rides instantly or schedule in advance",
  },
  {
    id: "driver",
    label: "Driver",
    icon: "🚗",
    accent: "#059669",
    accentText: "#047857",
    description: "Earn by driving on your own schedule",
  },
];

export default function Signup() {
  const [role, setRole] = useState("customer");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  const currentRole = ROLES.find((r) => r.id === role);

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // ── Validation ───────────────────────────────────────────────────────────
  const validate = () => {
    if (!form.name.trim()) return (setError("Full name is required."), false);
    if (form.name.trim().length < 2)
      return (setError("Name must be at least 2 characters."), false);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim() || !emailRegex.test(form.email.trim()))
      return (setError("Please enter a valid email address."), false);

    if (!form.password) return (setError("Password is required."), false);
    if (form.password.length < 6)
      return (setError("Password must be at least 6 characters."), false);

    if (form.password !== form.confirm)
      return (setError("Passwords do not match."), false);

    return true;
  };

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validate()) return;

    try {
      setLoading(true);

      // Backend POST /api/auth/register expects: name, email, password, accountType
      const body = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        accountType: role,
      };

      const res = await api.post("/auth/register", body);

      if (!res.data?.success) {
        setError(res.data?.message || "Registration failed. Please try again.");
        return;
      }

      const { user, token } = res.data.data;

      setSuccess("Account created! Redirecting...");

      // Update AuthContext (stores user, clears old tokens)
      login(user);

      // Re-store token AFTER login() so axios interceptor picks it up
      if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("authToken", token);
      }

      // Role-based redirect
      const accountType = user.accountType || role;
      setTimeout(() => {
        if (accountType === "driver") {
          navigate("/driver/dashboard", { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      }, 800);
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(msg || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Password strength indicator
  const pwdStrength = (() => {
    const p = form.password;
    if (!p) return null;
    if (p.length < 6)
      return { label: "Too short", color: "#EF4444", width: "25%" };
    if (p.length < 8) return { label: "Weak", color: "#F97316", width: "40%" };
    const strong = /[A-Z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p);
    const medium = /[A-Z]/.test(p) || /[0-9]/.test(p);
    if (strong) return { label: "Strong", color: "#059669", width: "100%" };
    if (medium) return { label: "Medium", color: "#2563EB", width: "65%" };
    return { label: "Fair", color: "#EAB308", width: "50%" };
  })();

  return (
    <div className="min-h-screen flex font-sans bg-white">
      {/* ── LEFT — Hero (same as Login) ─────────────────────────────────── */}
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
              <img
                src={logo}
                alt="Wave Logo"
                className="w-6 h-6 object-contain"
              />
            </div>
            <span className="text-white text-xl font-bold tracking-tight">
              Wave
            </span>
          </div>
        </div>

        {/* Hero copy */}
        <div className="relative z-10 px-12 pb-4">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-white/80 text-sm font-medium">
              Join 50,000+ users
            </span>
          </div>
          <h1 className="text-5xl font-extrabold text-white leading-tight tracking-tight mb-4">
            Start your
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">
              journey today.
            </span>
          </h1>
          <p className="text-gray-300 text-lg leading-relaxed max-w-sm">
            Sign up in seconds. Book rides, track drivers, and pay — all in one
            app.
          </p>
        </div>

        {/* Role benefit cards */}
        <div className="relative z-10 p-10 grid grid-cols-2 gap-3 border-t border-white/10">
          {ROLES.map((r) => (
            <div
              key={r.id}
              className={`rounded-xl p-4 border transition-all duration-200 cursor-pointer ${
                role === r.id
                  ? "bg-white/15 border-white/40"
                  : "bg-white/5 border-white/10"
              }`}
              onClick={() => {
                setRole(r.id);
                setError("");
              }}
            >
              <div className="text-xl mb-1">{r.icon}</div>
              <div className="text-white font-semibold text-sm">{r.label}</div>
              <div className="text-gray-400 text-xs mt-0.5 leading-tight">
                {r.description}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT — Form ─────────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile brand */}
          <div className="flex items-center gap-2 mb-6 lg:hidden">
            <div className="w-8 h-8 bg-gray-950 rounded-xl flex items-center justify-center">
              <span className="text-base">🌊</span>
            </div>
            <span className="text-gray-900 text-lg font-bold">Wave</span>
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Create account
            </h2>
            <p className="text-gray-500 mt-1.5">
              Join Wave and start riding today.
            </p>
          </div>

          {/* Role tabs */}
          <div className="flex gap-2 mb-6 p-1 bg-gray-100 rounded-2xl">
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRole(r.id);
                  setError("");
                }}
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

            {/* Success */}
            {success && (
              <div className="flex items-start gap-2.5 bg-green-50 border border-green-100 rounded-xl p-3.5 mb-5">
                <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-green-600 leading-snug">{success}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={set("name")}
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50"
                  />
                </div>
              </div>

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
                    value={form.email}
                    onChange={set("email")}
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
                    autoComplete="new-password"
                    value={form.password}
                    onChange={set("password")}
                    placeholder="Min 6 characters"
                    className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPwd ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {/* Strength bar */}
                {pwdStrength && (
                  <div className="mt-2">
                    <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: pwdStrength.width,
                          background: pwdStrength.color,
                        }}
                      />
                    </div>
                    <p
                      className="text-xs mt-1"
                      style={{ color: pwdStrength.color }}
                    >
                      {pwdStrength.label}
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={set("confirm")}
                    placeholder="Repeat your password"
                    className={`w-full pl-10 pr-12 py-3 border rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none transition-colors focus:ring-2 bg-gray-50 ${
                      form.confirm && form.confirm !== form.password
                        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                        : form.confirm && form.confirm === form.password
                          ? "border-green-300 focus:border-green-400 focus:ring-green-100"
                          : "border-gray-200 focus:border-gray-900 focus:ring-gray-900/10"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirm ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  {form.confirm && form.confirm === form.password && (
                    <CheckCircle2 className="absolute right-10 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                  )}
                </div>
              </div>

              {/* Terms note */}
              <p className="text-xs text-gray-400 leading-relaxed">
                By creating an account you agree to our{" "}
                <span
                  className="font-medium"
                  style={{ color: currentRole.accentText }}
                >
                  Terms of Service
                </span>{" "}
                and{" "}
                <span
                  className="font-medium"
                  style={{ color: currentRole.accentText }}
                >
                  Privacy Policy
                </span>
                .
              </p>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-white font-semibold text-sm transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: currentRole.accent }}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create {currentRole.label} account
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Login link */}
          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold transition-colors"
              style={{ color: currentRole.accentText }}
            >
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
