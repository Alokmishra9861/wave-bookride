// src/driver/Register.jsx
// Multi-step driver registration form.
// Step 1 → Personal info  |  Step 2 → License details  |  Step 3 → Vehicle info
//
// POST /api/driver/register

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  CheckCircle2,
  Car,
  User,
  CreditCard,
  Lock,
  Mail,
} from "lucide-react";
import api from "../services/api";

const ACCENT = "#059669"; // green — matches driver accent in Login
const ACCENT_LIGHT = "#ECFDF5";
const ACCENT_DARK = "#047857";

// ── Step labels ───────────────────────────────────────────────────────────────
const STEPS = [
  { id: 1, label: "Personal Info", Icon: User },
  { id: 2, label: "License", Icon: CreditCard },
  { id: 3, label: "Vehicle", Icon: Car },
];

// ── US States ─────────────────────────────────────────────────────────────────
const US_STATES = [
  "AL",
  "AK",
  "AZ",
  "AR",
  "CA",
  "CO",
  "CT",
  "DE",
  "FL",
  "GA",
  "HI",
  "ID",
  "IL",
  "IN",
  "IA",
  "KS",
  "KY",
  "LA",
  "ME",
  "MD",
  "MA",
  "MI",
  "MN",
  "MS",
  "MO",
  "MT",
  "NE",
  "NV",
  "NH",
  "NJ",
  "NM",
  "NY",
  "NC",
  "ND",
  "OH",
  "OK",
  "OR",
  "PA",
  "RI",
  "SC",
  "SD",
  "TN",
  "TX",
  "UT",
  "VT",
  "VA",
  "WA",
  "WV",
  "WI",
  "WY",
  "DC",
];

// ── Helper ────────────────────────────────────────────────────────────────────
function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-red-500">{msg}</p>;
}

function InputWrapper({ label, required, children, error }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {children}
      <FieldError msg={error} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
export default function DriverRegister() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [done, setDone] = useState(false);

  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fields, setFields] = useState({
    // Step 1 — Personal
    firstName: "",
    middleName: "",
    lastName: "",
    email: "",
    password: "",
    confirm: "",
    // Step 2 — License
    licenseNumber: "",
    dlState: "",
    ssn: "",
    // Step 3 — Vehicle
    vehicleModel: "",
    plateNumber: "",
  });

  const [errors, setErrors] = useState({});

  const set = (key) => (e) => {
    setFields((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: "" }));
    setApiError("");
  };

  // ── Validators per step ───────────────────────────────────────────────────
  function validateStep1() {
    const e = {};
    if (!fields.firstName.trim()) e.firstName = "First name is required";
    if (!fields.lastName.trim()) e.lastName = "Last name is required";
    if (!fields.email.trim()) {
      e.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
      e.email = "Enter a valid email address";
    }
    if (!fields.password) {
      e.password = "Password is required";
    } else if (fields.password.length < 8) {
      e.password = "Password must be at least 8 characters";
    }
    if (!fields.confirm) {
      e.confirm = "Please confirm your password";
    } else if (fields.confirm !== fields.password) {
      e.confirm = "Passwords do not match";
    }
    return e;
  }

  function validateStep2() {
    const e = {};
    if (!fields.licenseNumber.trim())
      e.licenseNumber = "License number is required";
    if (!fields.dlState) e.dlState = "State is required";
    if (!fields.ssn.trim()) {
      e.ssn = "SSN is required";
    } else if (!/^\d{9}$/.test(fields.ssn.replace(/\D/g, ""))) {
      e.ssn = "SSN must be exactly 9 digits";
    }
    return e;
  }

  function validateStep3() {
    const e = {};
    if (!fields.vehicleModel.trim())
      e.vehicleModel = "Vehicle model is required";
    if (!fields.plateNumber.trim()) e.plateNumber = "Plate number is required";
    return e;
  }

  // ── Navigation ────────────────────────────────────────────────────────────
  function handleNext() {
    const validators = { 1: validateStep1, 2: validateStep2, 3: validateStep3 };
    const e = validators[step]();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setStep((s) => s + 1);
  }

  function handleBack() {
    setApiError("");
    setStep((s) => s - 1);
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    const stepErrors = validateStep3();
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    try {
      setLoading(true);
      setApiError("");

      await api.post("/driver/register", {
        firstName: fields.firstName.trim(),
        middleName: fields.middleName.trim() || undefined,
        lastName: fields.lastName.trim(),
        email: fields.email.trim().toLowerCase(),
        password: fields.password,
        licenseNumber: fields.licenseNumber.trim(),
        dlState: fields.dlState,
        ssn: fields.ssn.replace(/\D/g, ""), // strip non-digits
        vehicleModel: fields.vehicleModel.trim(),
        plateNumber: fields.plateNumber.trim().toUpperCase(),
      });

      setDone(true);
    } catch (err) {
      setApiError(
        err.response?.data?.message || "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  // ── Success screen ────────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
            style={{ background: ACCENT_LIGHT }}
          >
            <CheckCircle2 size={32} color={ACCENT} />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">
            Application Submitted!
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-6">
            Your driver application is under review. Once approved by an admin
            and your background check clears, you'll be able to log in.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="w-full py-3 rounded-xl text-white font-semibold text-sm transition hover:opacity-90"
            style={{ background: ACCENT }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // ── Progress bar ──────────────────────────────────────────────────────────
  const progress = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="min-h-screen flex font-sans bg-white">
      {/* LEFT PANEL */}
      <div className="hidden lg:flex w-[48%] relative overflow-hidden bg-gray-950 flex-col justify-between">
        <img
          src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1400&q=85&auto=format&fit=crop"
          alt="Driver"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-gray-950/85 via-gray-900/60 to-gray-950/90" />

        <div className="relative z-10 p-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-lg">🌊</span>
            </div>
            <span className="text-white text-xl font-bold tracking-tight">
              Wave
            </span>
          </div>
        </div>

        <div className="relative z-10 px-12 pb-6">
          <div
            className="inline-flex items-center gap-2 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6"
            style={{ background: `${ACCENT}30` }}
          >
            <Car size={14} color="#6EE7B7" />
            <span className="text-white/80 text-sm font-medium">
              Become a Driver
            </span>
          </div>
          <h1 className="text-5xl font-extrabold text-white leading-tight tracking-tight mb-4">
            Drive on
            <br />
            <span
              className="text-transparent bg-clip-text"
              style={{
                backgroundImage: "linear-gradient(to right, #6EE7B7, #3B82F6)",
              }}
            >
              your terms.
            </span>
          </h1>
          <p className="text-gray-300 text-lg leading-relaxed max-w-sm">
            Set your own hours, earn competitive rates, and be part of the Wave
            community.
          </p>
        </div>

        <div className="relative z-10 p-10 grid grid-cols-3 gap-4 border-t border-white/10">
          {[
            { value: "1,200+", label: "Active drivers" },
            { value: "$25/hr", label: "Avg. earnings" },
            { value: "4.9 ★", label: "Driver rating" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-gray-400 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL */}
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
          <div className="mb-6">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Driver Registration
            </h2>
            <p className="text-gray-500 mt-1.5 text-sm">
              Complete all 3 steps to submit your application.
            </p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            {STEPS.map((s, i) => {
              const done = step > s.id;
              const active = step === s.id;
              return (
                <div key={s.id} className="flex items-center gap-2 flex-1">
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                      style={{
                        background: done || active ? ACCENT : "#E5E7EB",
                        color: done || active ? "#fff" : "#9CA3AF",
                      }}
                    >
                      {done ? <CheckCircle2 size={14} /> : s.id}
                    </div>
                    <span
                      className="text-xs font-medium hidden sm:block"
                      style={{ color: active ? ACCENT_DARK : "#9CA3AF" }}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="flex-1 h-px bg-gray-200 mx-1">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          background: ACCENT,
                          width: step > s.id ? "100%" : "0%",
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            {/* Accent bar */}
            <div
              className="h-1 rounded-full mb-6"
              style={{ background: ACCENT }}
            />

            {/* API error */}
            {apiError && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl p-3.5 mb-5">
                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-600 leading-snug">{apiError}</p>
              </div>
            )}

            <form
              onSubmit={
                step === 3
                  ? handleSubmit
                  : (e) => {
                      e.preventDefault();
                      handleNext();
                    }
              }
              className="space-y-4"
              noValidate
            >
              {/* ── STEP 1: Personal Info ─────────────────────────────── */}
              {step === 1 && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <InputWrapper
                      label="First Name"
                      required
                      error={errors.firstName}
                    >
                      <input
                        type="text"
                        autoComplete="given-name"
                        value={fields.firstName}
                        onChange={set("firstName")}
                        placeholder="John"
                        className="w-full px-3.5 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors"
                      />
                    </InputWrapper>
                    <InputWrapper
                      label="Last Name"
                      required
                      error={errors.lastName}
                    >
                      <input
                        type="text"
                        autoComplete="family-name"
                        value={fields.lastName}
                        onChange={set("lastName")}
                        placeholder="Smith"
                        className="w-full px-3.5 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors"
                      />
                    </InputWrapper>
                  </div>

                  <InputWrapper label="Middle Name" error={errors.middleName}>
                    <input
                      type="text"
                      autoComplete="additional-name"
                      value={fields.middleName}
                      onChange={set("middleName")}
                      placeholder="Optional"
                      className="w-full px-3.5 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors"
                    />
                  </InputWrapper>

                  <InputWrapper
                    label="Email Address"
                    required
                    error={errors.email}
                  >
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        autoComplete="email"
                        value={fields.email}
                        onChange={set("email")}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors"
                      />
                    </div>
                  </InputWrapper>

                  <InputWrapper
                    label="Password"
                    required
                    error={errors.password}
                  >
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type={showPwd ? "text" : "password"}
                        autoComplete="new-password"
                        value={fields.password}
                        onChange={set("password")}
                        placeholder="Min. 8 characters"
                        className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors"
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowPwd((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </InputWrapper>

                  <InputWrapper
                    label="Confirm Password"
                    required
                    error={errors.confirm}
                  >
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type={showConfirm ? "text" : "password"}
                        autoComplete="new-password"
                        value={fields.confirm}
                        onChange={set("confirm")}
                        placeholder="Re-enter password"
                        className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors"
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowConfirm((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </InputWrapper>
                </>
              )}

              {/* ── STEP 2: License Details ───────────────────────────── */}
              {step === 2 && (
                <>
                  <div className="p-3.5 rounded-xl text-sm text-gray-600 border border-gray-100 bg-gray-50 mb-2">
                    Your license and SSN details are used only for background
                    verification. Only the last 4 digits of your SSN are stored.
                  </div>

                  <InputWrapper
                    label="Driver's License Number"
                    required
                    error={errors.licenseNumber}
                  >
                    <input
                      type="text"
                      value={fields.licenseNumber}
                      onChange={set("licenseNumber")}
                      placeholder="e.g. D1234567"
                      className="w-full px-3.5 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors uppercase"
                    />
                  </InputWrapper>

                  <InputWrapper
                    label="Issuing State"
                    required
                    error={errors.dlState}
                  >
                    <select
                      value={fields.dlState}
                      onChange={set("dlState")}
                      className="w-full px-3.5 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors"
                    >
                      <option value="">Select state…</option>
                      {US_STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </InputWrapper>

                  <InputWrapper
                    label="Social Security Number (SSN)"
                    required
                    error={errors.ssn}
                  >
                    <input
                      type="password"
                      autoComplete="off"
                      inputMode="numeric"
                      maxLength={9}
                      value={fields.ssn}
                      onChange={(e) => {
                        // Only digits
                        const val = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 9);
                        setFields((f) => ({ ...f, ssn: val }));
                        setErrors((er) => ({ ...er, ssn: "" }));
                      }}
                      placeholder="9-digit SSN"
                      className="w-full px-3.5 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors"
                    />
                    <p className="mt-1 text-xs text-gray-400">
                      Enter all 9 digits — only the last 4 are saved.
                    </p>
                  </InputWrapper>
                </>
              )}

              {/* ── STEP 3: Vehicle Info ──────────────────────────────── */}
              {step === 3 && (
                <>
                  <InputWrapper
                    label="Vehicle Model"
                    required
                    error={errors.vehicleModel}
                  >
                    <div className="relative">
                      <Car className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={fields.vehicleModel}
                        onChange={set("vehicleModel")}
                        placeholder="e.g. Toyota Camry 2022"
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors"
                      />
                    </div>
                  </InputWrapper>

                  <InputWrapper
                    label="License Plate Number"
                    required
                    error={errors.plateNumber}
                  >
                    <input
                      type="text"
                      value={fields.plateNumber}
                      onChange={(e) => {
                        setFields((f) => ({
                          ...f,
                          plateNumber: e.target.value.toUpperCase(),
                        }));
                        setErrors((er) => ({ ...er, plateNumber: "" }));
                      }}
                      placeholder="e.g. ABC1234"
                      className="w-full px-3.5 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 bg-gray-50 transition-colors uppercase"
                    />
                  </InputWrapper>

                  {/* Summary */}
                  <div
                    className="rounded-xl p-4 text-sm space-y-1 border"
                    style={{
                      background: ACCENT_LIGHT,
                      borderColor: `${ACCENT}40`,
                    }}
                  >
                    <p className="font-semibold text-gray-700 mb-2">
                      Review before submitting
                    </p>
                    {[
                      [
                        "Name",
                        `${fields.firstName} ${fields.middleName || ""} ${fields.lastName}`.trim(),
                      ],
                      ["Email", fields.email],
                      [
                        "License",
                        `${fields.licenseNumber} (${fields.dlState})`,
                      ],
                      ["SSN", `••••• ${fields.ssn.slice(-4)}`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex gap-2 text-gray-600">
                        <span className="font-medium w-20 shrink-0">{k}:</span>
                        <span className="truncate">{v}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* ── Navigation buttons ────────────────────────────────── */}
              <div className="flex gap-3 pt-2">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex items-center gap-1.5 px-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    <ChevronLeft size={16} />
                    Back
                  </button>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ background: ACCENT }}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Submitting…
                    </>
                  ) : step < 3 ? (
                    <>
                      Continue
                      <ChevronRight size={16} />
                    </>
                  ) : (
                    <>
                      Submit Application
                      <ChevronRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Login link */}
          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold transition-colors"
              style={{ color: ACCENT_DARK }}
            >
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
