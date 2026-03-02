// src/admin/component/pages/Settings.jsx
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../context/AuthContext";
import { adminApi } from "../../../services/adminApi";

const Toggle = ({ checked, onChange }) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input
      type="checkbox"
      className="sr-only peer"
      checked={checked}
      onChange={onChange}
    />
    <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5 peer-focus:ring-2 peer-focus:ring-blue-500/20" />
  </label>
);

export default function Settings() {
  const { user: authUser, updateUser, logout } = useAuth();

  const [profile, setProfile] = useState({ name: "", email: "", phone: "" });
  const [prefs, setPrefs] = useState({
    emailNotifications: true,
    smsNotifications: true,
    pushNotifications: true,
    twoFactorAuth: false,
  });
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });

  const showMsg = (text, type = "success") => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3000);
  };

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.getSettings();
      if (data.success) {
        const u = data.data.user;
        setProfile({
          name: u.name || "",
          email: u.email || "",
          phone: u.phone || "",
        });
        setPrefs((p) => ({ ...p, ...(data.data.preferences || {}) }));
      }
    } catch {
      // Fallback to auth context if endpoint fails
      if (authUser)
        setProfile({
          name: authUser.name || "",
          email: authUser.email || "",
          phone: authUser.phone || "",
        });
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await adminApi.updateSettings({
        ...profile,
        preferences: prefs,
      });
      if (data.success) {
        updateUser(data.data);
        showMsg("Settings saved successfully!");
      }
    } catch (e) {
      showMsg(e.response?.data?.message || "Failed to save.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      showMsg("All password fields are required.", "error");
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showMsg("New passwords do not match.", "error");
      return;
    }
    if (pwForm.newPassword.length < 6) {
      showMsg("Password must be at least 6 characters.", "error");
      return;
    }
    setChangingPw(true);
    try {
      const { data } = await adminApi.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      if (data.success) {
        showMsg("Password changed successfully!");
        setPwForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch (e) {
      showMsg(
        e.response?.data?.message || "Incorrect current password.",
        "error",
      );
    } finally {
      setChangingPw(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Log out of all devices?")) {
      logout();
      // logout() clears isAuthenticated — RequireAuth guard will navigate to /login
    }
  };

  if (loading)
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="h-48 rounded-2xl bg-slate-200 animate-pulse"
          />
        ))}
      </div>
    );

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your admin account and preferences.
        </p>
      </div>

      {/* Message alert */}
      {msg.text && (
        <div
          className={`px-4 py-3 rounded-xl text-sm font-medium border ${
            msg.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-700"
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Profile */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <svg
            className="w-4 h-4 text-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          Profile Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              label: "Full Name",
              key: "name",
              type: "text",
              placeholder: "Admin Name",
            },
            {
              label: "Email Address",
              key: "email",
              type: "email",
              placeholder: "admin@wavrides.com",
            },
            {
              label: "Phone Number",
              key: "phone",
              type: "tel",
              placeholder: "+1 (555) 000-0000",
            },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key} className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {label}
              </label>
              <input
                type={type}
                placeholder={placeholder}
                value={profile[key]}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, [key]: e.target.value }))
                }
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <svg
            className="w-4 h-4 text-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
          Notifications & Security
        </h2>
        <div className="space-y-3">
          {[
            {
              key: "emailNotifications",
              label: "Email Notifications",
              desc: "Receive ride and system updates via email",
            },
            {
              key: "smsNotifications",
              label: "SMS Notifications",
              desc: "Get instant SMS alerts for critical events",
            },
            {
              key: "pushNotifications",
              label: "Push Notifications",
              desc: "Browser push notifications",
            },
            {
              key: "twoFactorAuth",
              label: "Two-Factor Authentication",
              desc: "Extra layer of security for your account",
            },
          ].map(({ key, label, desc }) => (
            <div
              key={key}
              className="flex items-center justify-between p-4 bg-slate-50 rounded-xl"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">{label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
              </div>
              <Toggle
                checked={prefs[key] || false}
                onChange={() => setPrefs((p) => ({ ...p, [key]: !p[key] }))}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <svg
            className="w-4 h-4 text-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          Change Password
        </h2>
        <div className="space-y-3">
          {[
            { label: "Current Password", key: "currentPassword" },
            { label: "New Password", key: "newPassword" },
            { label: "Confirm New Password", key: "confirmPassword" },
          ].map(({ label, key }) => (
            <div key={key} className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {label}
              </label>
              <input
                type="password"
                value={pwForm[key]}
                onChange={(e) =>
                  setPwForm((p) => ({ ...p, [key]: e.target.value }))
                }
                placeholder="••••••••"
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          ))}
          <button
            onClick={handleChangePassword}
            disabled={changingPw}
            className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 shadow-sm shadow-blue-200 transition-colors"
          >
            {changingPw ? "Changing password…" : "Change Password"}
          </button>
        </div>
      </div>

      {/* Account Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
        <h2 className="font-bold text-slate-900">Account Actions</h2>
        <button
          onClick={handleLogout}
          className="w-full py-2.5 bg-amber-600 text-white rounded-xl text-sm font-semibold hover:bg-amber-700 transition-colors"
        >
          Logout All Devices
        </button>
        <button
          onClick={() =>
            window.confirm("Delete admin account? This cannot be undone.") &&
            logout()
          }
          className="w-full py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors"
        >
          Delete Account
        </button>
      </div>

      {/* Save button */}
      <div className="pb-6">
        <button
          onClick={handleSaveProfile}
          disabled={saving}
          className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 disabled:opacity-50 shadow-sm shadow-blue-200 transition-colors flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <svg
                className="w-4 h-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>{" "}
              Saving…
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>{" "}
              Save All Settings
            </>
          )}
        </button>
      </div>
    </div>
  );
}
