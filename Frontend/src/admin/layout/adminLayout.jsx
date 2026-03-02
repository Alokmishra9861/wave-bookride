import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../component/sidebar/Sidebar";
import AdminHeader from "../component/Header/adminHeader";

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main area shifts right by sidebar width */}
      <div
        className="flex-1 flex flex-col transition-all duration-300"
        style={{ marginLeft: collapsed ? "68px" : "240px" }}
      >
        <AdminHeader collapsed={collapsed} />

        {/* Page content starts below the fixed header */}
        <main className="flex-1 mt-16 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
