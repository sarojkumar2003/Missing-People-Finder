import { useState, useRef, useEffect } from "react";
import { Bell, Search, User, Menu, LogOut, Settings, ChevronRight, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import "../../styles/AdminDashboard.css";

export default function AdminHeader({ title }) {
  const { user: currentUser, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/admin/reports?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowProfileMenu(false);
      setShowNotifications(false);
    }
  };

  return (
    <header className="admin-header relative z-40">
      <div className="flex items-center gap-4">
        <button className="lg:hidden text-slate-600 hover:text-purple-600 transition-colors">
          <Menu size={24} />
        </button>
        <h1 className="text-xl font-bold text-slate-800">{title || "Dashboard"}</h1>
      </div>

      <div className="flex items-center gap-6">
        <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-lg border border-slate-200 focus-within:border-purple-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-purple-100 transition-all">
          <Search size={18} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Search activities..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-sm w-64 placeholder:text-slate-400 text-slate-700"
          />
        </form>

        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => { setShowNotifications(!showNotifications); setShowProfileMenu(false); }}
              className={`relative p-2 rounded-full transition-colors ${showNotifications ? 'bg-purple-50 text-purple-600' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <h3 className="font-bold text-slate-800 text-sm tracking-tight">System Alerts</h3>
                  <span className="text-[10px] font-black uppercase tracking-widest text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full">3 New</span>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  <div className="p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors">
                    <p className="text-sm font-semibold text-slate-800">New Case Assigned</p>
                    <p className="text-xs text-slate-500 mt-1">A critical missing person report requires validation.</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-2">Just now</p>
                  </div>
                  <div className="p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors">
                    <p className="text-sm font-semibold text-slate-800">System Security Update</p>
                    <p className="text-xs text-slate-500 mt-1">Core platform protocols have been updated globally.</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-2">2 hours ago</p>
                  </div>
                </div>
                <div className="p-3 text-center border-t border-slate-100 bg-slate-50/50 hover:bg-slate-100 cursor-pointer transition-colors">
                   <p className="text-xs font-bold text-purple-600 flex items-center justify-center gap-1">View All Activity <ChevronRight size={14} /></p>
                </div>
              </div>
            )}
          </div>
          
          <div className="h-8 w-px bg-slate-200 mx-1"></div>
          
          {/* Profile Menu */}
          <div className="relative z-50" ref={profileRef}>
            <button 
              onClick={() => { setShowProfileMenu(!showProfileMenu); setShowNotifications(false); }}
              className="flex items-center gap-3 pl-2 group outline-none"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-800 leading-none group-hover:text-purple-600 transition-colors">{currentUser?.name || 'Administrator'}</p>
                <p className="text-xs text-slate-500 mt-1 font-bold tracking-wide uppercase">
                  {currentUser?.isSuperAdmin ? <span className="text-purple-600 font-extrabold flex items-center gap-1 justify-end"><ShieldCheck size={12}/> Super Admin</span> : 'Administrator'}
                </p>
              </div>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${showProfileMenu ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'bg-purple-100 text-purple-600 border border-purple-200 group-hover:bg-purple-200'}`}>
                <User size={20} />
              </div>
            </button>

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2">
                 <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                    <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      {currentUser?.name || 'Administrator'} 
                      {currentUser?.isSuperAdmin && <ShieldCheck size={14} className="text-purple-500" />}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{currentUser?.email || 'admin@system.local'}</p>
                 </div>
                 
                 <div className="p-2">
                    <button 
                      onClick={() => { setShowProfileMenu(false); navigate('/admin/settings'); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-colors"
                    >
                       <Settings size={16} /> Preferences
                    </button>
                 </div>
                 
                 <div className="p-2 border-t border-slate-100">
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                    >
                       <LogOut size={16} /> Terminate Session
                    </button>
                 </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
