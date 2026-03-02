  import React, { useState, useEffect, useRef } from "react";
  import { Bell, Search, Menu, LogOut, User, Wallet, HelpCircle, Activity } from "lucide-react";
  import { Link } from "react-router-dom";
  import logo from "../assets/logo.png";
  import { useAdmin } from "./component/pages/AdminContext";

  const Navbar = () => {
    const [openProfile, setOpenProfile] = useState(false);
    const profileRef = useRef(null);
    const { admin } = useAdmin();

    useEffect(() => {
      const handleClickOutside = (event) => {
        if (profileRef.current && !profileRef.current.contains(event.target)) {
          setOpenProfile(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

    return (
      <nav className="w-full bg-white border-b shadow-sm px-6 py-4 flex items-center justify-between">
        {/* LEFT SECTION */}
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-xl hover:bg-gray-100">
            <Menu size={22} />
          </button>

          <Link to="/">
            <img src={logo} alt="logo" className="w-14 h-14" />
          </Link>
        </div>

      

        {/* RIGHT SECTION */}
        <div className="flex items-center gap-4 relative">
          {/* NOTIFICATION */}
          <button className="relative p-2 rounded-xl hover:bg-gray-100">
            <Bell size={22} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* PROFILE */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setOpenProfile(!openProfile)}
              className="flex items-center gap-3 bg-gray-100 px-3 py-2 rounded-2xl hover:bg-gray-200 transition"
            >
              <img
                src={admin.avatar}
                alt="admin"
                className="w-9 h-9 rounded-full object-cover"
              />

              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-gray-800">
                  {admin.firstName} {admin.lastName}
                </p>
                <p className="text-xs text-gray-500">{admin.role}</p>
              </div>
            </button>

            {/* DROPDOWN */}
            {openProfile && (
              <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-xl border p-4 z-50">
                {/* PROFILE INFO */}
                <div className="flex items-center gap-3 border-b pb-3 mb-3">
                  <img
                    src={admin.avatar}
                    alt="admin"
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <p className="font-semibold text-gray-800">
                      {admin.firstName} {admin.lastName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {admin.role}
                    </p>
                  </div>
                </div>

                {/* MENU OPTIONS */}
                <div className="space-y-2">
                  <Link to="/admin/settings" className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-gray-100 text-sm">
                    <User size={18} />
                    Manage Account
                  </Link>

                  <Link to="/admin/payments" className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-gray-100 text-sm">
                    <Wallet size={18} />
                    Wallet
                  </Link>

                  <Link to="/admin/reports" className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-gray-100 text-sm">
                    <Activity size={18} />
                    Activity
                  </Link>

                  <Link to="/admin/support" className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-gray-100 text-sm">
                    <HelpCircle size={18} />
                    Help
                  </Link>
                </div>

                {/* LOGOUT */}
                <div className="border-t mt-3 pt-3">
                  <button className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-red-50 text-red-600 text-sm font-semibold">
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>
    );
  };

  export default Navbar;