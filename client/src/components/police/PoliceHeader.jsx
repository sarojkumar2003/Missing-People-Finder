import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Search, User, Menu, MapPin } from "lucide-react";
import useSystemLocation from "../../hooks/useSystemLocation";
import "../../styles/PoliceDashboard.css";

export default function PoliceHeader({ title }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const systemLocation = useSystemLocation("Downtown Sector 4");
  
  // Get officer data from localStorage (set during login)
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  const handleSearch = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/police/registry?query=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="police-header">
      <div className="flex items-center gap-4">
        <button className="lg:hidden text-slate-600">
          <Menu size={24} />
        </button>
        <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">{title || "Command Center"}</h1>
      </div>

      <div className="flex items-center gap-8">
        <div className="hidden md:flex items-center gap-3 bg-slate-50 px-5 py-2.5 rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all">
          <Search size={18} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Search cases, IDs, or records..." 
            className="bg-transparent border-none outline-none text-sm w-72 font-medium text-slate-700"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>

        <div className="flex items-center gap-5">
          <button 
            className="relative p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
            onClick={() => navigate("/police/alerts")}
          >
            <Bell size={22} />
            <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white shadow-sm"></span>
          </button>
          
          <div className="h-8 w-px bg-slate-200"></div>
          
          <div className="flex items-center gap-3.5 pl-2 cursor-pointer group" onClick={() => navigate("/profile")}>
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900 leading-none group-hover:text-blue-700 transition-colors">
                {user?.name || "Officer Terminal"}
              </p>
              <p className="text-[11px] font-bold text-blue-600 uppercase mt-1 tracking-wider flex items-center gap-1 justify-end">
                <MapPin size={10} /> {systemLocation.name}
              </p>
            </div>
            <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center text-blue-700 border border-blue-100 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
              <User size={22} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
