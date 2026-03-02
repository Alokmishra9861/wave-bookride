import React from "react";
import Navbar from "./Navbar";
import Sidebar from "./component/sidebar/Sidebar";
import { Routes, Route, useLocation } from "react-router-dom";
import Dashboard from "./component/dashboard/Dashboard";
import UserManagement from "./component/pages/UserManagement";
import DriverManagement from "./component/pages/DriverManagement";
import RideBooking from "./component/pages/RideBooking";
import RoutePricing from "./component/pages/RoutePricing";
import PaymentandWallet from "./component/pages/PaymentandWallet";
import NotificationManagement from "./component/pages/NotificationManagement";
import ReportsAnalytics from "./component/pages/ReportsAnalytics";
import SupportPanel from "./component/pages/SupportPanel";
import Settings from "./component/pages/Settings";
import { AnimatePresence, motion } from "framer-motion";
import { AdminProvider } from "./component/pages/AdminContext";


const PageTransition = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
};

function Layout() {
  const location = useLocation();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 bg-gray-50 overflow-hidden">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<PageTransition><Dashboard /></PageTransition>} />
              <Route path="/users" element={<PageTransition><UserManagement /></PageTransition>} />
              <Route path="/drivers" element={<PageTransition><DriverManagement /></PageTransition>} />
              <Route path="/rides" element={<PageTransition><RideBooking /></PageTransition>} />
              <Route path="/pricing" element={<PageTransition><RoutePricing /></PageTransition>} />
              <Route path="/payments" element={<PageTransition><PaymentandWallet /></PageTransition>} />
              <Route path="/notifications" element={<PageTransition><NotificationManagement /></PageTransition>} />
              <Route path="/reports" element={<PageTransition><ReportsAnalytics /></PageTransition>} />
              <Route path="/support" element={<PageTransition><SupportPanel /></PageTransition>} />
              <Route path="/settings" element={<PageTransition><Settings /></PageTransition>} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

const Admin = () => {
  return (
    <AdminProvider>
      <Layout />
    </AdminProvider>
  );
};

export default Admin;
