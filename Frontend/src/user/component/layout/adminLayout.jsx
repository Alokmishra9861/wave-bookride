import { Outlet } from "react-router-dom";
import Sidebar from "../admin/component/sidebar/Sidebar";
import AdminHeader from "../admin/components/AdminHeader";

export default function AdminLayout() {
  return (
    <div className="flex h-screen bg-[#0B1120] text-white">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />

        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
