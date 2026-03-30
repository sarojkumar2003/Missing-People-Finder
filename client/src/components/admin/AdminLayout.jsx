import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import "../../styles/AdminDashboard.css";

export default function AdminLayout({ children, title }) {
  return (
    <div className="admin-layout">
      {/* Sidebar - fixed */}
      <AdminSidebar />

      {/* Main Content Area */}
      <main className="admin-main">
        <AdminHeader title={title} />
        
        <div className="admin-content">
          {children}
        </div>
      </main>
    </div>
  );
}
