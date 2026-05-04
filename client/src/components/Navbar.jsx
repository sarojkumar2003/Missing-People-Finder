import { useState } from "react";
import { Menu, X, Shield, Users, FileText, Search, Activity, User, LogOut, Settings, MapPin } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function Navbar() {

  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isRouteActive = (path) => location.pathname === path;

  // Define Links based on Role
  const getNavLinks = () => {
    if (!user) {
      return [
        { name: "Home", path: "/", icon: <Activity size={18} /> },
        { name: "Cases", path: "/cases", icon: <FileText size={18} /> },
        { name: "Find Location", path: "/find-location", icon: <MapPin size={18} /> },
        { name: "About", path: "/about", icon: <Users size={18} /> },
      ];
    }

    switch (user.role) {
      case "admin":
        return [
          { name: "Dashboard", path: "/admin/dashboard", icon: <Activity size={18} /> },
          { name: "Manage Users", path: "/admin/manage-users", icon: <Users size={18} /> },
          { name: "System Logs", path: "/admin/logs", icon: <Shield size={18} /> },
          { name: "Reports", path: "/admin/reports", icon: <FileText size={18} /> },
          { name: "Settings", path: "/admin/settings", icon: <Settings size={18} /> },
        ];
      case "police":
        return [
          { name: "Unit Dashboard", path: "/police/dashboard", icon: <Activity size={18} /> },
          { name: "Missing Reports", path: "/police/cases", icon: <FileText size={18} /> },
          { name: "Verify Identity", path: "/police/verify", icon: <Shield size={18} /> },
          { name: "Mobile Scanner", path: "/police/scanner", icon: <Search size={18} /> },
        ];
      case "family":
        return [
          { name: "Search Person", path: "/search-person", icon: <Search size={18} /> },
          { name: "Upload Details", path: "/upload-details", icon: <FileText size={18} /> },
          { name: "Track Status", path: "/track-status", icon: <Activity size={18} /> },
        ];
      default: // user
        return [
          { name: "Home", path: "/", icon: <Activity size={18} /> },
          { name: "My Cases", path: "/my-cases", icon: <FileText size={18} /> },
          { name: "Find Location", path: "/find-location", icon: <MapPin size={18} /> },
          { name: "Upload Photo", path: "/upload-photo", icon: <Search size={18} /> },
        ];
    }
  };

  const navLinks = getNavLinks();

  return (
    <nav className="fixed top-0 w-full bg-slate-900 border-b border-slate-800 text-white shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white focus:outline-none">
            <span className="bg-purple-600 outline outline-1 outline-purple-500 rounded p-1.5 flex items-center justify-center">
              <Shield size={20} className="text-white" />
            </span>
            
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-6">

            {navLinks.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isRouteActive(item.path) 
                    ? "bg-slate-800 text-purple-400" 
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            ))}

          </div>

          {/* Desktop Auth Section */}
          <div className="hidden lg:flex items-center gap-4">
            {!user ? (
              <Link
                to="/login"
                className="px-5 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors shadow-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
              >
                Login
              </Link>
            ) : (
              <div className="flex items-center gap-3 border-l border-slate-700 pl-4">
                <Link
                  to="/profile"
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                    isRouteActive("/profile")
                      ? "bg-purple-900/50 border-purple-500 text-purple-300"
                      : "bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white"
                  }`}
                  title="My Profile"
                >
                  <User size={16} />
                  <span className="hidden xl:block capitalize">{user.name?.split(" ")[0]}</span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-1.5 text-slate-400 hover:text-red-400 transition-colors focus:outline-none"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md focus:outline-none"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <div 
        className={`lg:hidden transition-all duration-300 ease-in-out overflow-hidden ${
          open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="bg-slate-900 border-t border-slate-800 px-4 pt-2 pb-6 space-y-1 shadow-inner">
          
          <div className="py-2 mb-2">
             {user && <p className="text-xs text-slate-400 font-medium px-3 uppercase tracking-wider mb-2">Navigation</p>}
          </div>

          {navLinks.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium ${
                isRouteActive(item.path)
                  ? "bg-slate-800 text-purple-400 border-l-2 border-purple-500"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span className={isRouteActive(item.path) ? "text-purple-500" : "text-slate-500"}>
                {item.icon}
              </span>
              {item.name}
            </Link>
          ))}

          <div className="pt-4 mt-4 border-t border-slate-800">
            {!user ? (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center w-full py-3 bg-purple-600 text-white rounded-lg text-base font-medium shadow-sm active:bg-purple-700"
              >
                Login to Account
              </Link>
            ) : (
              <div className="space-y-3">
                <Link
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 bg-slate-800 border border-slate-700 text-white rounded-lg text-base font-medium"
                >
                  <User size={20} className="text-slate-400" />
                  View Profile
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full py-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-base font-medium active:bg-red-500/20"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}