import React, { useState } from "react";
import { useAuth } from "../context/AuthContext"; // ✅ Fixed import
import { useBooking } from "../context/BookingContext"; // ✅ Fixed import
import { useNavigate, useLocation } from "react-router-dom";

const User = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoggedIn, logout } = useAuth(); // ✅ Correct usage
  const { bookingHistory } = useBooking(); // ✅ Correct usage
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Not Logged In
          </h2>
          <p className="text-gray-600 mb-6">Please login to continue</p>
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const menuItems = [
    { label: "Profile", path: "/user/profile", icon: "👤" },
    { label: "Book Ride", path: "/book-ride", icon: "🚗" },
    { label: "My Rides", path: "/user/bookings", icon: "📋" },
    { label: "Wallet", path: "/user/wallet", icon: "💳" },
    { label: "Account Settings", path: "/user/settings", icon: "⚙️" },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">🚕 Wave Rides</h1>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            ☰
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-4 gap-8 p-4">
          {/* Sidebar */}
          <aside
            className={`lg:col-span-1 ${
              sidebarOpen ? "block" : "hidden"
            } lg:block`}
          >
            {/* User Card */}
            <div className="bg-gradient-to-b from-gray-900 to-gray-800 text-white rounded-lg shadow-lg p-6 mb-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="text-4xl">👤</div>
                <div>
                  <h3 className="font-bold text-lg">{user?.name}</h3>
                  <p className="text-gray-300 text-sm">{user?.email}</p>
                </div>
              </div>
              <div className="bg-gray-700 rounded p-3 text-sm">
                <p className="text-gray-300">Phone</p>
                <p className="font-semibold">{user?.phone}</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="space-y-2 mb-6">
              {menuItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                    isActive(item.path)
                      ? "bg-blue-600 text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </nav>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
            >
              Logout
            </button>

            {/* Stats */}
            <div className="mt-8 bg-white rounded-lg shadow p-6">
              <h3 className="font-bold text-gray-900 mb-4">Your Stats</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Rides:</span>
                  <span className="font-semibold">{user?.totalRides || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Rating:</span>
                  <span className="font-semibold">
                    ⭐ {user?.averageRating || 5.0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Spent:</span>
                  <span className="font-semibold">
                    ${user?.totalSpent || 0}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-3">
            {children || (
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Welcome, {user?.name}!
                </h2>
                <p className="text-gray-600 mb-6">
                  What would you like to do today?
                </p>

                {/* Quick Actions */}
                <div className="grid md:grid-cols-2 gap-6">
                  <button
                    onClick={() => navigate("/book-ride")}
                    className="p-6 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition text-left"
                  >
                    <p className="text-3xl mb-2">🚗</p>
                    <h3 className="font-bold text-lg text-gray-900">
                      Book a Ride
                    </h3>
                    <p className="text-gray-600">
                      Find and book your next ride
                    </p>
                  </button>

                  <button
                    onClick={() => navigate("/user/bookings")}
                    className="p-6 border-2 border-green-600 rounded-lg hover:bg-green-50 transition text-left"
                  >
                    <p className="text-3xl mb-2">📋</p>
                    <h3 className="font-bold text-lg text-gray-900">
                      My Rides
                    </h3>
                    <p className="text-gray-600">
                      View your ride history and details
                    </p>
                  </button>

                  <button
                    onClick={() => navigate("/user/profile")}
                    className="p-6 border-2 border-purple-600 rounded-lg hover:bg-purple-50 transition text-left"
                  >
                    <p className="text-3xl mb-2">👤</p>
                    <h3 className="font-bold text-lg text-gray-900">Profile</h3>
                    <p className="text-gray-600">
                      Edit your profile information
                    </p>
                  </button>

                  <button
                    onClick={() => navigate("/user/wallet")}
                    className="p-6 border-2 border-yellow-600 rounded-lg hover:bg-yellow-50 transition text-left"
                  >
                    <p className="text-3xl mb-2">💳</p>
                    <h3 className="font-bold text-lg text-gray-900">Wallet</h3>
                    <p className="text-gray-600">Manage your wallet balance</p>
                  </button>
                </div>

                {/* Recent Rides */}
                {bookingHistory && bookingHistory.length > 0 && (
                  <div className="mt-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">
                      Recent Rides
                    </h3>
                    <div className="space-y-3">
                      {bookingHistory.slice(0, 3).map((ride, idx) => (
                        <div
                          key={idx}
                          className="bg-gray-50 p-4 rounded-lg border border-gray-200"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold text-gray-900">
                                {ride.pickupLocation} → {ride.dropoffLocation}
                              </p>
                              <p className="text-sm text-gray-600">
                                {ride.rideType} • {ride.passengers} passengers
                              </p>
                            </div>
                            <p className="font-bold text-blue-600">
                              ${ride.totalFare || 0}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default User;
