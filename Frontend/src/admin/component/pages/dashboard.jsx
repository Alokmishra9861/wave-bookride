// src/admin/component/pages/dashboard.jsx
// Imports ONLY what actually exists:
//   ../component/dashboard/statsCard       ✅
//   ../component/dashboard/revenueChart    ✅
//   ../component/dashboard/rideChart       ✅
//   ../component/dashboard/recentRideTables ✅
// NO quickActions import (file doesn't exist)

import { useState, useEffect, useContext, useCallback } from "react";
import { AuthContext } from "../../../context/AuthContext";
import { adminApi } from "../../../services/adminApi";
import StatsCard from "../dashboard/statsCard";
import RevenueChart from "../dashboard/revenueChart";
import RideChart from "../dashboard/rideChart";
import RecentRidesTable from "../dashboard/recentRideTables";

// ── SVG Icons ────────────────────────────────────────────────────────────────
const IconUsers = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);

const IconDriver = () => (
  <svg
    className="w-5 h-5"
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
);

const IconRide = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 4h13l2 5H3V4zm0 0L1 12h18M3 9h14"
    />
  </svg>
);

const IconRevenue = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const IconRefresh = () => (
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
      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
    />
  </svg>
);

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

// ─────────────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user } = useContext(AuthContext);

  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [rideData, setRideData] = useState([]);
  const [recentRides, setRecentRides] = useState([]);

  const [statsLoading, setStatsLoading] = useState(true);
  const [revenueLoading, setRevenueLoading] = useState(true);
  const [rideLoading, setRideLoading] = useState(true);
  const [ridesLoading, setRidesLoading] = useState(true);

  const [error, setError] = useState("");

  // ── Fetch helpers ─────────────────────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const { data } = await adminApi.getDashboardStats();
      if (data.success) setStats(data.data);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchRevenue = useCallback(async (period = "6m") => {
    setRevenueLoading(true);
    try {
      const { data } = await adminApi.getRevenueChart(period);
      if (data.success) setRevenueData(data.data);
    } catch (e) {
      console.error("Revenue chart:", e.message);
    } finally {
      setRevenueLoading(false);
    }
  }, []);

  const fetchRideStats = useCallback(async () => {
    setRideLoading(true);
    try {
      const { data } = await adminApi.getRideChart(7);
      if (data.success) setRideData(data.data);
    } catch (e) {
      console.error("Ride chart:", e.message);
    } finally {
      setRideLoading(false);
    }
  }, []);

  const fetchRecentRides = useCallback(async () => {
    setRidesLoading(true);
    try {
      const { data } = await adminApi.getRecentRides(8);
      if (data.success) setRecentRides(data.data);
    } catch (e) {
      console.error("Recent rides:", e.message);
    } finally {
      setRidesLoading(false);
    }
  }, []);

  // ── Load everything in parallel on mount ─────────────────────────────────
  useEffect(() => {
    fetchStats();
    fetchRevenue("6m");
    fetchRideStats();
    fetchRecentRides();
  }, [fetchStats, fetchRevenue, fetchRideStats, fetchRecentRides]);

  const handleRefresh = () => {
    setError("");
    fetchStats();
    fetchRevenue("6m");
    fetchRideStats();
    fetchRecentRides();
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* ── Page header ── */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400">
            {greeting()}, {user?.name?.split(" ")[0] || "Admin"} 👋
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            Operations Dashboard
          </h1>
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 px-4 py-2.5 rounded-xl hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all"
        >
          <IconRefresh />
          Refresh
        </button>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
          <svg
            className="w-4 h-4 flex-shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          <span className="flex-1">{error}</span>
          <button
            onClick={() => setError("")}
            className="text-red-400 hover:text-red-600 transition-colors"
          >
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}

      {/* ── 4 Stats cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          title="Total Users"
          value={stats?.totalUsers?.toLocaleString()}
          change={stats?.usersChange}
          icon={<IconUsers />}
          accentColor="bg-blue-600"
          loading={statsLoading}
        />
        <StatsCard
          title="Total Drivers"
          value={stats?.totalDrivers?.toLocaleString()}
          change={stats?.driversChange}
          icon={<IconDriver />}
          accentColor="bg-violet-600"
          loading={statsLoading}
        />
        <StatsCard
          title="Total Rides"
          value={stats?.totalRides?.toLocaleString()}
          change={stats?.ridesChange}
          icon={<IconRide />}
          accentColor="bg-emerald-600"
          loading={statsLoading}
        />
        <StatsCard
          title="Total Revenue"
          value={
            stats?.totalRevenue != null
              ? `$${stats.totalRevenue.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
              : undefined
          }
          change={stats?.revenueChange}
          icon={<IconRevenue />}
          accentColor="bg-amber-500"
          loading={statsLoading}
        />
      </div>

      {/* ── Secondary stats row ── */}
      {stats && !statsLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            {
              label: "Active Drivers Now",
              val: stats.activeDrivers,
              color: "text-emerald-600",
              bg: "bg-emerald-50 border-emerald-200",
            },
            {
              label: "Completed Rides",
              val: stats.completedRides,
              color: "text-blue-600",
              bg: "bg-blue-50 border-blue-200",
            },
            {
              label: "New Users (30d)",
              val: stats.newUsersThisMonth,
              color: "text-violet-600",
              bg: "bg-violet-50 border-violet-200",
            },
            {
              label: "New Rides (30d)",
              val: stats.newRidesThisMonth,
              color: "text-amber-600",
              bg: "bg-amber-50 border-amber-200",
            },
          ].map(({ label, val, color, bg }) => (
            <div key={label} className={`rounded-xl border px-4 py-3 ${bg}`}>
              <p className={`text-xl font-bold ${color}`}>
                {val?.toLocaleString() ?? "—"}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        <div className="xl:col-span-3">
          <RevenueChart
            data={revenueData}
            loading={revenueLoading}
            onPeriodChange={fetchRevenue}
          />
        </div>
        <div className="xl:col-span-2">
          <RideChart data={rideData} loading={rideLoading} />
        </div>
      </div>

      {/* ── Recent rides table ── */}
      <RecentRidesTable rides={recentRides} loading={ridesLoading} />
    </div>
  );
}
