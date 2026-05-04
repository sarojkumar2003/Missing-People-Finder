import { NavLink } from "react-router-dom";
import { 
  LayoutDashboard, 
  FileSearch, 
  ShieldAlert, 
  Search, 
  Settings, 
  LogOut,
  ShieldHalf,
  Database,
  UserPlus,
  AlertTriangle
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import "../../styles/PoliceDashboard.css";

export default function PoliceSidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const menuGroups = [
    {
      label: "Operations",
      items: [
        { name: "Unit Dashboard", path: "/police/dashboard", icon: <LayoutDashboard size={20} /> },
        { name: "Active Missing Reports", path: "/police/cases", icon: <FileSearch size={20} /> },
        { name: "Case Management", path: "/police/management", icon: <ShieldAlert size={20} /> },
      ]
    },
    {
      label: "Field Tools",
      items: [
        { name: "Found Person Entry", path: "/police/found-entry", icon: <UserPlus size={20} /> },
        { name: "Report Missing Person", path: "/police/report", icon: <AlertTriangle size={20} /> },
        { name: "ID Scanner", path: "/police/scanner", icon: <Search size={20} /> },
      ]
    },
    {
      label: "Intelligence",
      items: [
        { name: "Registry Search", path: "/police/registry", icon: <Database size={20} /> },
        { name: "Tactical Alerts", path: "/police/alerts", icon: <ShieldHalf size={20} /> },
        { name: "Biometric Search", path: "/police/biometric-search", icon: <Search size={20} /> },
      ]
    }
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="police-sidebar">
      <div className="police-sidebar-logo">
        <div className="w-9 h-9 bg-blue-700 rounded-xl flex items-center justify-center text-white shadow-lg">
          <ShieldHalf size={22} />
        </div>
        <span>POLICE DEP.</span>
      </div>

      <nav className="police-sidebar-nav">
        {menuGroups.map((group, idx) => (
          <div key={idx} className="police-nav-group">
            <h3 className="police-nav-label">{group.label}</h3>
            {group.items.map((item, i) => (
              <NavLink 
                key={i} 
                to={item.path} 
                className={({ isActive }) => `police-nav-link ${isActive ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.name}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="p-5 mt-auto border-t border-slate-700/50">
        <button 
          onClick={handleLogout}
          className="police-nav-link w-full text-left"
        >
          <LogOut size={20} />
          <span>Go Off Duty (Logout)</span>
        </button>
      </div>
    </aside>
  );
}
