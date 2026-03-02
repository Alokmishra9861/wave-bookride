/* Backup of App.jsx before minimal repro */
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { BookingProvider } from "./context/BookingContext";

// Layout Components
import Navbar from "./user/component/layout/Navbar";
import Footer from "./user/component/layout/Footer";

// Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/signup";
import BookRide from "./pages/BookRide";
import PreBook from "./pages/PreBook";
import FareResults from "./pages/FareResults";
import BookingConfirm from "./pages/BookingConfirm";
import BookingHistory from "./pages/BookingHistory";
import Profile from "./user/pages/Profile";
import User from "./user/User";

// Protected Route Component
import { useAuth } from "./context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Router>
      <InnerApp />
    </Router>
  );
}

function InnerApp() {
  const location = useLocation();
  const showPublicNavbar = !location.pathname.startsWith("/user");

  return (
    <AuthProvider>
      <BookingProvider>
        <div className="min-h-screen flex flex-col bg-gray-50">
          {showPublicNavbar && <Navbar />}

          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* user area */}
              <Route
                path={"/user/" + "*"}
                element={
                  <ProtectedRoute>
                    <User />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </BookingProvider>
    </AuthProvider>
  );
}

export default App;
