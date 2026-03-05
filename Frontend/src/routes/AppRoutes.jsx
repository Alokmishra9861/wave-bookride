// src/routes/AppRoutes.jsx
//
// ─── COMPLETE ROUTE MAP ────────────────────────────────────────────────────────
//
//  PUBLIC (no login needed — anyone can visit)
//  /                → Home.jsx          (your landing page with booking widget)
//  /booking         → BookRide.jsx      (book a ride page)
//  /prebook         → PreBook.jsx       (schedule a ride page)
//  /about           → About.jsx
//  /login           → Login.jsx         (redirects away if already logged in)
//  /signup          → Signup.jsx        (redirects away if already logged in)
//
//  PROTECTED — Customer (must be logged in as accountType: "customer")
//  /user/rides      → user/pages/myRides.jsx
//  /user/activity   → user/pages/Activity.jsx
//  /user/wallet     → user/pages/Wallet.jsx
//  /user/profile    → user/pages/Profile.jsx
//  /user/account    → user/pages/manageAccount.jsx
//
//  PROTECTED — Admin (must be logged in as accountType: "admin")
//  /admin/dashboard         → admin Dashboard
//  /admin/users             → UserManagement
//  /admin/drivers           → DriverManagement
//  /admin/rides             → RideBooking
//  /admin/payments          → PaymentAndWallet
//  /admin/analytics         → ReportsAnalytics
//  /admin/routes            → RoutePricing
//  /admin/notifications     → NotificationManagement
//  /admin/support           → SupportPanel
//  /admin/settings          → Settings
//
//  PROTECTED — Driver
//  /driver/dashboard        → DriverDashboard.jsx
//
// ──────────────────────────────────────────────────────────────────────────────

import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ── PUBLIC pages (src/pages/) ─────────────────────────────────────────────────
import Home from "../pages/Home";
import BookRide from "../pages/BookRide";
import PreBook from "../pages/PreBook";
import About from "../pages/About";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import PaymentPage from "../pages/PaymentPage";
import BookingSuccess from "../pages/BookingSuccess";

// ── PROTECTED — Customer pages (src/user/pages/) ─────────────────────────────
import MyRides from "../user/pages/myRides";
import Activity from "../user/pages/Activity";
import Wallet from "../user/pages/Wallet";
import Profile from "../user/pages/Profile";
import ManageAccount from "../user/pages/manageAccount";

// ── PROTECTED — Admin layout + pages (src/admin/) ────────────────────────────
import AdminLayout from "../admin/layout/adminLayout";
import Dashboard from "../admin/component/pages/dashboard";
import UserManagement from "../admin/component/pages/UserManagement";
import DriverManagement from "../admin/component/pages/DriverManagement";
import RideBooking from "../admin/component/pages/RideBooking";
import PaymentAndWallet from "../admin/component/pages/PaymentandWallet";
import ReportsAnalytics from "../admin/component/pages/ReportsAnalytics";
import RoutePricing from "../admin/component/pages/RoutePricing";
import NotificationManagement from "../admin/component/pages/NotificationManagement";
import SupportPanel from "../admin/component/pages/SupportPanel";
import Settings from "../admin/component/pages/Settings";

// ── PROTECTED — Driver (src/driver/) ─────────────────────────────────────────
import DriverDashboard from "../driver/DriverDashboard";

// ── Customer layout (navbar on all /user/* pages) ─────────────────────────────
import UserLayout from "../user/layout/UserLayout";

// ─────────────────────────────────────────────────────────────────────────────
// GUARDS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * RequireAuth — redirects to /login if not authenticated.
 * If authenticated but wrong role, sends them to their own panel.
 */
function RequireAuth({ children, role }) {
  const { isAuthenticated, user, loading } = useAuth();

  // Wait for AuthContext to finish rehydrating from localStorage
  if (loading) return null;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (role && user?.accountType !== role) {
    if (user?.accountType === "admin")
      return <Navigate to="/admin/dashboard" replace />;
    if (user?.accountType === "driver")
      return <Navigate to="/driver/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}

/**
 * AlreadyLoggedIn — wraps /login and /signup.
 * If already logged in, skip the auth page and go to the right panel.
 */
function AlreadyLoggedIn({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return null;
  if (!isAuthenticated) return children;

  if (user?.accountType === "admin")
    return <Navigate to="/admin/dashboard" replace />;
  if (user?.accountType === "driver")
    return <Navigate to="/driver/dashboard" replace />;
  return <Navigate to="/" replace />; // customer → home
}

// ─────────────────────────────────────────────────────────────────────────────
// ROUTE TREE
// ─────────────────────────────────────────────────────────────────────────────
export default function AppRoutes() {
  return (
    <Routes>
      {/* ═══════════════════════════════════════════
          PUBLIC — anyone can see these pages
      ═══════════════════════════════════════════ */}

      {/* Home — your Home.jsx with "Go anywhere with Wave" */}
      <Route path="/" element={<Home />} />

      {/* Book a ride — "See Prices" button / navbar "Book" link */}
      <Route path="/booking" element={<BookRide />} />

      {/* Prebook / schedule — navbar "Prebook" link */}
      <Route path="/prebook" element={<PreBook />} />

      {/* About page — navbar "About" link */}
      <Route path="/about" element={<About />} />

      {/* Login — smart redirect if already logged in */}
      <Route
        path="/login"
        element={
          <AlreadyLoggedIn>
            <Login />
          </AlreadyLoggedIn>
        }
      />

      {/* Signup — smart redirect if already logged in */}
      <Route
        path="/signup"
        element={
          <AlreadyLoggedIn>
            <Signup />
          </AlreadyLoggedIn>
        }
      />

      {/* Stripe payment form — protected, customer only */}
      <Route
        path="/payment"
        element={
          <RequireAuth role="customer">
            <PaymentPage />
          </RequireAuth>
        }
      />

      {/* Booking success page — protected, customer only */}
      <Route
        path="/booking-success"
        element={
          <RequireAuth role="customer">
            <BookingSuccess />
          </RequireAuth>
        }
      />

      {/* ═══════════════════════════════════════════
          PROTECTED — CUSTOMER PANEL (/user/*)
          UserLayout wraps all child pages with
          the customer navbar + footer
      ═══════════════════════════════════════════ */}
      <Route
        path="/user"
        element={
          <RequireAuth role="customer">
            <UserLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="rides" replace />} />
        <Route path="rides" element={<MyRides />} />
        <Route path="activity" element={<Activity />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="profile" element={<Profile />} />
        <Route path="account" element={<ManageAccount />} />
      </Route>

      {/* ═══════════════════════════════════════════
          PROTECTED — ADMIN PANEL (/admin/*)
          AdminLayout wraps all child pages with
          the sidebar + header
      ═══════════════════════════════════════════ */}
      <Route
        path="/admin"
        element={
          <RequireAuth role="admin">
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="drivers" element={<DriverManagement />} />
        <Route path="rides" element={<RideBooking />} />
        <Route path="payments" element={<PaymentAndWallet />} />
        <Route path="analytics" element={<ReportsAnalytics />} />
        <Route path="routes" element={<RoutePricing />} />
        <Route path="notifications" element={<NotificationManagement />} />
        <Route path="support" element={<SupportPanel />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* ═══════════════════════════════════════════
          PROTECTED — DRIVER PANEL (/driver/*)
      ═══════════════════════════════════════════ */}
      <Route
        path="/driver/dashboard"
        element={
          <RequireAuth role="driver">
            <DriverDashboard />
          </RequireAuth>
        }
      />

      {/* ═══════════════════════════════════════════
          CATCH-ALL — unknown URL → home
      ═══════════════════════════════════════════ */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
