import React, { useState } from "react";
import logo from "../../../assets/logo.png";
import { ChevronDown } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

const Navbar = () => {
  const [openMenu, setOpenMenu] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Check if we should hide the main navbar content
  const hideNavbarContent =
    location.pathname === "/signup" ||
    location.pathname === "/login" ||
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/driver");

  const toggleMenu = (menu) => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  const { user, logout, isLoggedIn } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="w-full bg-white text-black shadow">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* LOGO ALWAYS SHOW */}
        <div className="flex items-center gap-3 cursor-pointer">
          <Link to="/">
            <img src={logo} alt="logo" className="w-28 h-28 object-contain" />
          </Link>
        </div>

        {/* ❌ HIDE CENTER + RIGHT IF SIGNUP PAGE */}
        {!hideNavbarContent && (
          <>
            {/* CENTER MENU */}
            <div className="hidden md:flex items-center gap-8 relative">
              {/* BOOK */}
              <div className="relative">
                <Link to="/user/booking">
                  <button className="flex items-center gap-1 hover:text-blue-600">
                    Book
                  </button>
                </Link>

                {/* {openMenu === "book" && (
                  <div className="absolute top-10 left-0 bg-white text-black rounded-xl shadow-lg w-48 p-3 space-y-2">
                    <p className="hover:bg-gray-100 p-2 rounded">Home to Airport</p>
                    <p className="hover:bg-gray-100 p-2 rounded">Airport to Home</p>
                    <p className="hover:bg-gray-100 p-2 rounded">Outstation</p>
                  </div>
                )} */}
              </div>

              {/* PREBOOK */}
              <div className="relative">
                <Link
                  to="/prebook"
                  className="flex items-center gap-1 hover:text-blue-600"
                >
                  Prebook
                </Link>
              </div>

              {/* ABOUT */}
              <div className="relative">
                <Link
                  to="/about"
                  className="flex items-center gap-1 hover:text-blue-600"
                >
                  About
                </Link>
              </div>
            </div>

            {/* RIGHT */}
            <div className="flex items-center gap-4 relative">
              {!isLoggedIn && (
                <>
                  <select className="bg-neutral-800 px-3 py-2 rounded-lg text-sm">
                    <option>EN</option>
                    <option>HI</option>
                    <option>OD</option>
                  </select>

                  <button className="text-sm">Help</button>
                </>
              )}

              {/* IF NOT LOGGED IN */}
              {!isLoggedIn && (
                <>
                  <Link to="/login">
                    <button className="px-5 py-2 rounded-full font-semibold text-sm border border-blue-600 text-blue-600 hover:bg-blue-50">
                      Login
                    </button>
                  </Link>

                  <Link to="/signup">
                    <button className="px-6 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm">
                      Signup
                    </button>
                  </Link>
                </>
              )}

              {/* IF LOGGED IN → SHOW PROFILE */}
              {isLoggedIn && user && (
                <div className="relative">
                  <img
                    src={user.image || "https://i.pravatar.cc/150?img=12"}
                    alt="user"
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="w-10 h-10 rounded-full cursor-pointer border-2 border-blue-600"
                  />

                  {/* DROPDOWN */}
                  {showProfileMenu && (
                    <div className="absolute right-0 top-14 w-72 bg-white text-black rounded-2xl shadow-2xl p-4 z-50">
                      {/* USER INFO */}
                      <div className="flex items-center gap-3 border-b pb-3 mb-3">
                        <img
                          src={user.image}
                          alt="user"
                          className="w-12 h-12 rounded-full"
                        />
                        <div>
                          <p className="font-semibold">
                            {user.name || user.email}
                          </p>
                          <p className="text-sm text-gray-500">View Profile</p>
                        </div>
                      </div>

                      {/* MENU ITEMS */}
                      <div className="space-y-2 text-sm">
                        <div className="hover:bg-gray-100 p-2 rounded-lg cursor-pointer">
                          Help
                        </div>

                        <div className="hover:bg-gray-100 p-2 rounded-lg cursor-pointer">
                          Wallet
                        </div>

                        <div className="hover:bg-gray-100 p-2 rounded-lg cursor-pointer">
                          Activity
                        </div>

                        <div className="hover:bg-gray-100 p-2 rounded-lg cursor-pointer">
                          Manage Account
                        </div>

                        <button
                          onClick={handleLogout}
                          className="w-full text-left text-red-500 hover:bg-red-50 p-2 rounded-lg"
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
