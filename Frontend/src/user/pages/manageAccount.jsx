import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  updateNotificationSettings,
  getNotificationSettings,
  deleteUserAccount,
} from "../../services/userService";
import { Bell, Lock, Trash2, Save } from "lucide-react";

const ManageAccount = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: true,
    pushNotifications: true,
    marketingEmails: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchNotificationSettings();
  }, []);

  const fetchNotificationSettings = async () => {
    try {
      const data = await getNotificationSettings();
      setNotificationSettings(data.data);
    } catch (err) {
      console.error("Failed to load notification settings", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key) => {
    setNotificationSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await updateNotificationSettings(notificationSettings);
      setSuccess("Settings saved successfully!");

      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to save settings: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = window.prompt(
      `Type "${user?.name}" to confirm account deletion:`,
    );

    if (confirmDelete === user?.name) {
      try {
        setSaving(true);
        await deleteUserAccount();
        alert("Your account has been deleted.");
        logout();
        navigate("/login");
      } catch (err) {
        alert("Failed to delete account: " + err.message);
      } finally {
        setSaving(false);
        setShowDeleteModal(false);
      }
    } else {
      alert("Confirmation text did not match.");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="text-gray-600 mt-4">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">
        Account Settings
      </h2>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}

      {/* Notification Settings */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Bell size={24} />
          <h3 className="text-xl font-bold text-gray-900">
            Notification Preferences
          </h3>
        </div>

        <div className="space-y-4">
          {[
            { key: "emailNotifications", label: "Email Notifications" },
            { key: "smsNotifications", label: "SMS Notifications" },
            { key: "pushNotifications", label: "Push Notifications" },
            { key: "marketingEmails", label: "Marketing & Promotional Emails" },
          ].map(({ key, label }) => (
            <div
              key={key}
              className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0"
            >
              <label className="text-gray-700 font-medium">{label}</label>
              <button
                onClick={() => handleToggle(key)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                  notificationSettings[key] ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    notificationSettings[key]
                      ? "translate-x-5"
                      : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
        >
          <Save size={18} />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {/* Security Settings */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Lock size={24} />
          <h3 className="text-xl font-bold text-gray-900">Security</h3>
        </div>

        <div className="space-y-4">
          <button className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold">
            Change Password
          </button>
          <button className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold">
            Enable Two-Factor Authentication
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 border-2 border-red-200 rounded-lg shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <Trash2 size={24} className="text-red-600" />
          <h3 className="text-xl font-bold text-red-600">Danger Zone</h3>
        </div>

        <p className="text-gray-700 mb-4">
          Permanently delete your account and all associated data. This action
          cannot be undone.
        </p>

        <button
          onClick={() => setShowDeleteModal(true)}
          className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
        >
          Delete Account
        </button>
      </div>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-2xl font-bold text-red-600 mb-4">
              Delete Account
            </h3>

            <p className="text-gray-700 mb-4">
              Are you sure you want to delete your account? This action is
              permanent and cannot be undone. All your data will be deleted.
            </p>

            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-red-700">
                Type your name below to confirm: <strong>{user?.name}</strong>
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={saving}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
              >
                {saving ? "Deleting..." : "Delete Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAccount;
