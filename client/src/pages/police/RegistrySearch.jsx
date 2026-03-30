import React, { useState, useEffect } from "react";
import PoliceLayout from "../../components/police/PoliceLayout";
import { 
  Search, 
  Filter, 
  User, 
  Fingerprint, 
  MapPin, 
  Shield, 
  Zap,
  ChevronRight,
  Database,
  Calendar,
  Layers,
  Activity,
  AlertTriangle,
  RotateCcw,
  Loader2
} from "lucide-react";
import { Link } from "react-router-dom";
import { getPoliceCases } from "../../services/policeService";

const API_URL = "http://localhost:5000";
const getPhotoUrl = (photo) => photo ? (photo.startsWith("http") ? photo : `${API_URL}${photo}`) : null;

export default function RegistrySearch() {
  const [allCases, setAllCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    name: "",
    ageMin: "",
    ageMax: "",
    gender: "any",
    marks: "",
    jurisdiction: "any",
    caseType: "any"
  });

  useEffect(() => {
    fetchRegistry();
  }, []);

  const fetchRegistry = async () => {
    setLoading(true);
    try {
      const res = await getPoliceCases();
      setAllCases(res.data);
    } catch (error) {
      console.error("Registry fetch failed", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = allCases.filter(c => {
    const matchesName = c.fullName?.toLowerCase().includes(filters.name.toLowerCase());
    const matchesAge = (!filters.ageMin || c.age >= parseInt(filters.ageMin)) && 
                       (!filters.ageMax || c.age <= parseInt(filters.ageMax));
    const matchesGender = filters.gender === "any" || c.gender === filters.gender;
    const matchesMarks = c.identifyingMarks?.toLowerCase().includes(filters.marks.toLowerCase());
    const matchesJurisdiction = filters.jurisdiction === "any" || c.jurisdiction === filters.jurisdiction;
    const matchesType = filters.caseType === "any" || c.caseType === filters.caseType;

    return matchesName && matchesAge && matchesGender && matchesMarks && matchesJurisdiction && matchesType;
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({ name: "", ageMin: "", ageMax: "", gender: "any", marks: "", jurisdiction: "any", caseType: "any" });
  };

  return (
    <PoliceLayout>
      <div className="p-8 max-w-[1600px] mx-auto min-h-screen">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-slate-900/40 border border-slate-700">
                <Database size={24} className="text-blue-400" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Registry <span className="text-blue-600">Interrogator</span></h1>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mt-1">Classified: Jurisdictional Intelligence Node</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4 bg-white/50 backdrop-blur-md px-6 py-3 rounded-2xl border border-white shadow-sm self-start md:self-auto">
             <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Global Sync ACTIVE</span>
             </div>
             <div className="w-px h-6 bg-slate-200 mx-2" />
             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Records: <span className="text-slate-900 font-black">{allCases.length}</span>
             </div>
          </div>
        </header>

        <div className="grid grid-cols-12 gap-6 lg:gap-10">
          {/* Left: Tactical Filters Sidebar */}
          <div className="col-span-12 lg:col-span-4 xl:col-span-3">
            <div className="bg-slate-900 rounded-[2.5rem] p-6 lg:p-8 text-white shadow-2xl shadow-slate-900/40 sticky top-8 border border-white/5 overflow-hidden">
              {/* Grid Background Effect */}
              <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffffff 0.5px, transparent 0.5px)', backgroundSize: '20px 20px' }} />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] flex items-center gap-3">
                    <Filter size={16} /> Forensic Parameters
                  </h3>
                  <button onClick={resetFilters} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white">
                    <RotateCcw size={16} />
                  </button>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Operational Search</label>
                    <div className="relative group">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={16} />
                      <input 
                        name="name" value={filters.name} onChange={handleFilterChange}
                        placeholder="Search ID/Name..." 
                        className="w-full bg-slate-800/50 border border-slate-700/50 text-white rounded-xl pl-10 pr-4 py-3 h-12 outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all text-xs font-medium placeholder:text-slate-600" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Min Age</label>
                      <input 
                        type="number" name="ageMin" value={filters.ageMin} onChange={handleFilterChange}
                        placeholder="0" className="w-full bg-slate-800/50 border border-slate-700/50 text-white rounded-xl px-2 py-3 outline-none focus:border-blue-500/50 transition-all h-12 text-center text-xs font-bold" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Max Age</label>
                      <input 
                        type="number" name="ageMax" value={filters.ageMax} onChange={handleFilterChange}
                        placeholder="99" className="w-full bg-slate-800/50 border border-slate-700/50 text-white rounded-xl px-2 py-3 outline-none focus:border-blue-500/50 transition-all h-12 text-center text-xs font-bold" 
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Gender Profile</label>
                    <div className="grid grid-cols-2 gap-2">
                       {['any', 'male', 'female', 'other'].map(g => (
                         <button 
                            key={g}
                            onClick={() => setFilters(prev => ({...prev, gender: g}))}
                            className={`px-3 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                              filters.gender === g 
                              ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/30 scale-105" 
                              : "bg-slate-800/50 border-slate-700/50 text-slate-500 hover:border-slate-600"
                            }`}
                         >
                           {g}
                         </button>
                       ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Registry Type</label>
                    <select 
                      name="caseType" value={filters.caseType} onChange={handleFilterChange}
                      className="w-full bg-slate-800/50 border border-slate-700/50 text-white rounded-2xl px-5 py-4 outline-none focus:border-blue-500/50 appearance-none font-bold text-sm h-14"
                    >
                      <option value="any">GLOBAL ARCHIVES</option>
                      <option value="missing">MISSING PERSONS</option>
                      <option value="found">FOUND SUBJECTS</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Biometric Markers</label>
                    <div className="relative">
                      <Fingerprint className="absolute left-4 top-4 text-slate-500" size={18} />
                      <textarea 
                        name="marks" value={filters.marks} onChange={handleFilterChange}
                        placeholder="Scan for scars, tattoos, distinctive features..." 
                        className="w-full bg-slate-800/50 border border-slate-700/50 text-white rounded-2xl pl-12 pr-4 py-4 h-32 resize-none outline-none focus:border-blue-500/50 transition-all font-medium placeholder:text-slate-600 text-sm leading-relaxed"
                      ></textarea>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Forensic Results Feed */}
          <div className="col-span-12 lg:col-span-8 xl:col-span-9 space-y-8">
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-4">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
                    <Layers size={18} className="text-blue-500" /> Active Registry Matches
                  </h3>
                  <div className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-900 border border-slate-200">
                    COUNT: {filteredResults.length}
                  </div>
               </div>
               
               <div className="flex items-center gap-4">
                 <div className="flex items-center -space-x-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center">
                        <User size={14} className="text-slate-400" />
                      </div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center text-[8px] font-black text-white">
                      +12
                    </div>
                 </div>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Agents Connected</span>
               </div>
            </div>

            {loading ? (
              <div className="py-40 flex flex-col items-center justify-center bg-white rounded-[3rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="absolute inset-0 bg-blue-600/5 animate-pulse" />
                <Loader2 size={48} className="text-blue-600 animate-spin mb-6 relative z-10" />
                <p className="font-black text-slate-900 tracking-[0.4em] uppercase text-xs relative z-10">Interrogating Master Database...</p>
                <div className="mt-4 flex gap-2 relative z-10">
                   <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.3s]" />
                   <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.15s]" />
                   <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                </div>
              </div>
            ) : filteredResults.length === 0 ? (
              <div className="bg-white rounded-[3rem] p-32 border-2 border-dashed border-slate-200 text-center relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-20" />
                 
                 <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse shadow-inner">
                    <Shield size={42} className="text-red-300" />
                 </div>
                 
                 <h2 className="text-2xl font-black text-slate-900 mb-4 uppercase tracking-tighter italic">Zero Matches Identified</h2>
                 <p className="text-slate-500 font-medium max-w-md mx-auto leading-relaxed">
                   The current interrogation parameters yielded no tactical matches in the centralized registry. 
                   <span className="block mt-2 text-blue-600 font-bold uppercase text-[10px] tracking-widest">Redefine search queries or contact Sector Command.</span>
                 </p>
                 
                 <div className="mt-12 flex justify-center gap-4">
                    <button onClick={resetFilters} className="px-8 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-slate-900/40">
                       Reset Parameters
                    </button>
                    <Link to="/police/report-person" className="px-8 py-4 bg-white border-2 border-slate-100 text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">
                       File New Report
                    </Link>
                 </div>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
                {filteredResults.map((c) => (
                  <Link 
                    to={`/police/case-details/${c._id}`}
                    key={c._id} 
                    className="group bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-blue-600/10 transition-all duration-500 block relative"
                  >
                    <div className="aspect-[4/5] relative overflow-hidden">
                      {c.photo
                        ? <img src={getPhotoUrl(c.photo)} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 grayscale group-hover:grayscale-0" />
                        : <div className="w-full h-full bg-slate-200 flex items-center justify-center"><User size={64} className="text-slate-300" /></div>
                      }
                      
                      {/* Tactical Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                      
                      <div className={`absolute top-6 left-6 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] backdrop-blur-xl border border-white/20 shadow-2xl ${
                        c.caseType === "missing" ? "bg-red-500/30 text-red-50" : "bg-emerald-500/30 text-emerald-50"
                      }`}>
                        {c.caseType === 'missing' ? 'CRITICAL_MISSING' : 'FOUND_SUBJECT'}
                      </div>

                      <div className="absolute bottom-8 left-8 right-8">
                         <div className="flex items-center gap-2 mb-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_#3b82f6]" />
                            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest font-mono">ID: {c._id.substring(0, 8)}</span>
                         </div>
                         <h2 className="text-2xl font-black text-white tracking-tighter leading-tight group-hover:text-blue-400 transition-colors uppercase italic">{c.fullName}</h2>
                         <div className="mt-4 flex items-center gap-4">
                            <div className="flex items-center gap-2 text-white/60">
                               <MapPin size={14} className="text-blue-400" />
                               <span className="text-[10px] font-bold uppercase tracking-widest truncate max-w-[120px]">{c.jurisdiction || "Central District"}</span>
                            </div>
                         </div>
                      </div>

                      {/* Hover Scanline Effect */}
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-blue-500/50 shadow-[0_0_15px_#3b82f6] -translate-y-full group-hover:animate-[scan_2s_linear_infinite]" />
                    </div>

                    <div className="p-8 space-y-6 bg-white transition-colors group-hover:bg-slate-50/50">
                       <div className="flex items-center justify-between">
                          <div className="space-y-1">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Forensic Profile</p>
                             <div className="flex items-center gap-3">
                                <span className="text-sm font-bold text-slate-900">{c.age} Y/O</span>
                                <span className="w-1 h-1 rounded-full bg-slate-300" />
                                <span className="text-sm font-bold text-slate-900 uppercase">{c.gender}</span>
                             </div>
                          </div>
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all group-hover:rotate-12">
                             <Activity size={20} />
                          </div>
                       </div>
                       
                       <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                             <div className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black text-slate-500 group-hover:text-blue-600 transition-colors">
                                {new Date(c.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}
                             </div>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] font-black text-blue-600 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                             View Dossier <ChevronRight size={14} />
                          </div>
                       </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(500%); }
        }
        .police-label {
          display: block;
          font-size: 10px;
          font-weight: 900;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-bottom: 0.5rem;
        }
      `}</style>
    </PoliceLayout>
  );
}
