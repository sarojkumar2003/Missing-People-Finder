import { NavLink } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  ShieldCheck, 
  FileSearch, 
  Database, 
  Settings, 
  History,
  LogOut,
  Fingerprint
} from "lucide-react";
import "../../styles/AdminDashboard.css";

export default function AdminSidebar() {
  const menuGroups = [
    {
      label: "Main",
      items: [
        { name: "Dashboard", path: "/admin/dashboard", icon: <LayoutDashboard size={20} /> },
        { name: "Case Management", path: "/admin/reports", icon: <FileSearch size={20} /> },
      ]
    },
    {
      label: "User Management",
      items: [
        { name: "Police Officers", path: "/admin/police", icon: <ShieldCheck size={20} /> },
        { name: "Standard Users", path: "/admin/users", icon: <Users size={20} /> },
        { name: "Admin Accounts", path: "/admin/admins", icon: <Fingerprint size={20} /> },
      ]
    },
    {
      label: "System",
      items: [
        { name: "Persons Database", path: "/admin/missing-persons", icon: <Database size={20} /> },
        { name: "Citizen DB (Mock)", path: "/admin/citizen-registry", icon: <Users size={20} /> },
        { name: "Citizen Directory", path: "/admin/citizen-directory", icon: <Users size={20} /> },
        { name: "Activity Logs", path: "/admin/logs", icon: <History size={20} /> },
        { name: "Settings", path: "/admin/settings", icon: <Settings size={20} /> },
      ]
    }
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-logo">
        <div className="w-8 h-8 flex items-center justify-center text-white bg-purple-600 rounded-lg shadow-sm shadow-purple-500/20">
          <Fingerprint size={20} />
        </div>
        <span>Family Connect</span>
      </div>

      <nav className="admin-sidebar-nav">
        {menuGroups.map((group, idx) => (
          <div key={idx} className="admin-nav-group">
            <h3 className="admin-nav-label">{group.label}</h3>
            {group.items.map((item, i) => (
              <NavLink 
                key={i} 
                to={item.path} 
                className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.name}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="p-4 mt-auto border-t border-slate-800">
        <button 
          onClick={handleLogout}
          className="admin-nav-link w-full text-left"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
