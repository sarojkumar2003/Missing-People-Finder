import React, { useState, useEffect } from "react";
import PoliceLayout from "../../components/police/PoliceLayout";
import { 
  ClipboardList, 
  Search, 
  Filter, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Shield,
  ExternalLink,
  MapPin,
  RefreshCw
} from "lucide-react";
import { Link } from "react-router-dom";
import { getPoliceCases } from "../../services/policeService";

const API_URL = "http://localhost:5000";
const getPhotoUrl = (photo) => photo ? (photo.startsWith("http") ? photo : `${API_URL}${photo}`) : null;

export default function CaseManagement() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("active"); // default to active so new cases show immediately
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedImage, setSelectedImage] = useState(null); // Fullscreen viewer

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      const res = await getPoliceCases();
      setCases(res.data);
    } catch (error) {
      console.error("Failed to fetch cases", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCases = cases.filter(c => {
    const nameStr = c.fullName || "";
    const idStr = c._id || "";
    const matchesSearch = nameStr.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          idStr.includes(searchQuery);
    
    if (activeTab === "assigned") return matchesSearch && c.assignedPolice;
    if (activeTab === "active") return matchesSearch && c.verificationStatus !== "resolved";
    if (activeTab === "resolved") return matchesSearch && c.verificationStatus === "resolved";
    return matchesSearch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "verified": return "text-blue-600 bg-blue-50 border-blue-100";
      case "resolved": return "text-emerald-600 bg-emerald-50 border-emerald-100";
      case "matched": return "text-amber-600 bg-amber-50 border-amber-100";
      default: return "text-slate-500 bg-slate-50 border-slate-100";
    }
  };

  return (
    <PoliceLayout>
      <div className="p-6">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <ClipboardList size={22} />
              </div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Case Management Hub</h1>
            </div>
            <p className="text-slate-500 font-medium">
              Tactical Tracking &bull; {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
            {["assigned", "active", "resolved"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all uppercase tracking-widest ${
                  activeTab === tab 
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20" 
                  : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-12 gap-8">
          {/* Main List Area */}
          <div className="col-span-12 lg:col-span-9 space-y-6">
            {/* Search & Statistics */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-grow">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Universal Tactical Search (Name, Case ID, Markings...)"
                  className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-4 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button 
                onClick={fetchCases}
                className="px-6 py-4 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2 font-bold"
              >
                <RefreshCw size={18} className={loading ? "animate-spin text-blue-600" : ""} /> Sync
              </button>
              <button className="px-6 py-4 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2 font-bold hidden sm:flex">
                <Filter size={18} /> Filters
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm max-h-[650px] overflow-y-auto hide-scrollbar">
              <table className="w-full text-left border-collapse relative">
                <thead className="sticky top-0 bg-white z-10 shadow-sm">
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Subject / ID</th>
                    <th className="px-4 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Status</th>
                    <th className="px-4 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Last Update</th>
                    <th className="px-4 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Jurisdiction</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-8 py-20 text-center text-slate-400 font-bold italic tracking-wide">
                        SYNCHRONIZING WITH CENTRAL TACTICAL REGISTRY...
                      </td>
                    </tr>
                  ) : filteredCases.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-8 py-20 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <AlertCircle size={40} className="text-slate-200" />
                          <p className="text-slate-400 font-bold">NO TACTICAL CASES RECORDED IN THIS SECTOR</p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredCases.map((c) => (
                    <tr key={c._id} className="group hover:bg-slate-50/50 transition-colors border-b border-slate-50 last:border-0 font-medium">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div 
                            className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shadow-sm flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all group-hover:scale-110"
                            onClick={() => c.photo && setSelectedImage(getPhotoUrl(c.photo))}
                          >
                            {c.photo
                              ? <img 
                                  src={getPhotoUrl(c.photo)} 
                                  alt={c.fullName} 
                                  className="w-full h-full object-cover" 
                                  onError={(e)=>{ e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(c.fullName || 'U')}&background=e2e8f0&color=64748b&bold=true`; }} 
                                />
                              : <span className="text-slate-400 text-sm font-black uppercase">{c.fullName?.[0] || "?"}</span>
                            }
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 truncate max-w-[200px]">
                              {c.displayName || c.fullName || `Unknown ${c.gender || ''} (${c.age || '??'} yrs)`}
                            </p>
                            <p className="text-[10px] font-mono text-slate-400 uppercase">{c._id.substring(0, 12)}...</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border ${getStatusColor(c.verificationStatus)}`}>
                          {c.verificationStatus}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2 text-slate-500 text-xs">
                          <Clock size={14} />
                          {new Date(c.updatedAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-slate-600 flex items-center gap-1.5">
                          <MapPin size={14} className="text-slate-300" />
                          {c.jurisdiction || "Global"}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <Link 
                          to={`/police/case-details/${c._id}`}
                          className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-900 hover:text-white transition-all text-xs font-bold"
                        >
                          MANAGE <ChevronRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tactical Sidebar */}
          <div className="col-span-12 lg:col-span-3 space-y-8">
            <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-2xl shadow-slate-900/40 relative overflow-hidden">
              {/* Graphic Element */}
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-600/20 rounded-full blur-3xl" />
              
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-2 relative z-10">
                <Shield size={14} /> Unit Summary
              </h3>
              
              <div className="space-y-6 relative z-10">
                <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-2xl border border-slate-700/50">
                  <span className="text-xs font-bold text-slate-400">Tactical Load</span>
                  <span className="text-xl font-bold text-white">{filteredCases.length}</span>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
                    <span className="text-xs font-medium text-slate-300">Active Investigations</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                    <span className="text-xs font-medium text-slate-300">Successful Reunions</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <AlertCircle size={14} /> Tactical Guidelines
              </h3>
               <ul className="space-y-4">
                {[
                  "Maintain forensic integrity during data entry.",
                  "Cross-verify biometric matches manually.",
                  "Update case status within 24 hours of change.",
                  "Archive resolved cases immediately."
                ].map((item, i) => (
                  <li key={i} className="flex gap-3 text-xs text-slate-500 leading-relaxed group">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-200 mt-1 shrink-0 group-hover:bg-blue-400 transition-colors" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <Link 
              to="/police/report"
              className="group flex items-center justify-between p-6 bg-blue-600 rounded-3xl text-white shadow-xl shadow-blue-600/30 hover:bg-blue-700 transition-all active:scale-95"
            >
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <CheckCircle2 size={24} />
                 </div>
                 <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200">Initiate New</p>
                    <p className="font-bold">Missing Report</p>
                 </div>
              </div>
              <ChevronRight size={20} className="text-blue-300 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Fullscreen Image Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh] w-full mx-4 outline-none" onClick={e => e.stopPropagation()}>
            <button 
              className="absolute -top-12 right-0 sm:-right-12 text-white/50 hover:text-white transition-colors"
              onClick={() => setSelectedImage(null)}
            >
              <AlertCircle size={32} className="rotate-45" /> {/* Close X proxy */}
            </button>
            <img 
              src={selectedImage} 
              alt="Subject High-Res" 
              className="w-full h-full object-contain rounded-2xl shadow-2xl ring-1 ring-white/10" 
            />
          </div>
        </div>
      )}
    </PoliceLayout>
  );
}
