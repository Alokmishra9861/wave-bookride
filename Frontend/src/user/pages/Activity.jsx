import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { getActivityHistory } from "../../services/userService";
import { Calendar, MapPin, User, DollarSign } from "lucide-react";

const Activity = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchActivity();
  }, [filter]);

  const fetchActivity = async () => {
    try {
      setLoading(true);
      const data = await getActivityHistory();
      let filtered = data.data || [];

      if (filter !== "all") {
        filtered = filtered.filter((activity) => activity.type === filter);
      }

      setActivities(filtered);
    } catch (err) {
      setError("Failed to load activity");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case "ride":
        return "🚗";
      case "payment":
        return "💳";
      case "review":
        return "⭐";
      case "booking":
        return "📋";
      default:
        return "📝";
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">
        Activity & History
      </h2>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-4 mb-6 bg-white rounded-lg shadow p-4">
        {["all", "ride", "payment", "review"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              filter === tab
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 mt-4">Loading activity...</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-600 text-lg">No activity found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity._id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
            >
              <div className="flex items-start gap-4">
                <div className="text-3xl">{getActivityIcon(activity.type)}</div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">
                    {activity.title || activity.type.toUpperCase()}
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">
                    {activity.description}
                  </p>
                  {activity.details && (
                    <p className="text-gray-700 mt-2 text-sm">
                      {activity.details}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 font-semibold">
                    {new Date(activity.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(activity.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  {activity.amount && (
                    <p
                      className={`mt-2 font-bold ${
                        activity.type === "payment"
                          ? "text-red-600"
                          : "text-gray-900"
                      }`}
                    >
                      ${Math.abs(activity.amount)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Activity;
