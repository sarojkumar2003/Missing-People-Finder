import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PoliceLayout from "../../components/police/PoliceLayout";
import { getPoliceCases } from "../../services/policeService";
import { 
  FileText, 
  ShieldCheck, 
  Clock, 
  Search,
  AlertCircle,
  TrendingUp,
  Activity,
  ArrowUpRight,
  UserCheck,
  Navigation
} from "lucide-react";
import "../../styles/PoliceDashboard.css";

export default function PoliceDashboard() {
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [stats, setStats] = useState({
    activeCases: 0,
    urgentCases: 0,
    matchedCases: 0,
    totalAssigned: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPoliceData = async () => {
      try {
        const res = await getPoliceCases();
        const allCases = res.data || [];
        setCases(allCases);

        // Calculate stats
        setStats({
          activeCases: allCases.filter(c => c.verificationStatus !== "Matched" && c.verificationStatus !== "Recovered").length,
          urgentCases: allCases.filter(c => c.verificationStatus === "Pending" && c.age < 12).length,
          matchedCases: allCases.filter(c => c.verificationStatus === "Matched").length,
          totalAssigned: allCases.length
        });

      } catch (error) {
        console.error("Police Dashboard Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPoliceData();
  }, []);

  const policeStats = [
    { 
        title: "Active Reports", 
        value: stats.activeCases, 
        icon: <FileText size={22} />, 
        color: "text-blue-600", 
        bg: "bg-blue-50",
        desc: "Requires immediate attention",
        path: "/police/cases"
    },
    { 
        title: "Urgent (Under 12)", 
        value: stats.urgentCases, 
        icon: <AlertCircle size={22} />, 
        color: "text-rose-600", 
        bg: "bg-rose-50",
        desc: "Priority age category",
        path: "/police/cases"
    },
    { 
        title: "Successfully Matched", 
        value: stats.matchedCases, 
        icon: <UserCheck size={22} />, 
        color: "text-emerald-600", 
        bg: "bg-emerald-50",
        desc: "Awaiting final recovery",
        path: "/police/management"
    },
    { 
        title: "Total Tracked", 
        value: stats.totalAssigned, 
        icon: <Navigation size={22} />, 
        color: "text-amber-600", 
        bg: "bg-amber-50",
        desc: "Cases in your jurisdiction",
        path: "/police/cases"
    }
  ];

  if (loading) {
    return (
      <PoliceLayout title="Officer Terminal">
        <div className="flex items-center justify-center p-24">
          <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-blue-700"></div>
        </div>
      </PoliceLayout>
    );
  }

  return (
    <PoliceLayout title="Operational Unit Dashboard">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 mb-10">
        {policeStats.map((stat, i) => (
          <div 
            key={i} 
            className="police-stat-card cursor-pointer group"
            onClick={() => navigate(stat.path)}
          >
            <div className={`police-icon-box ${stat.bg} ${stat.color} mb-5 shadow-sm group-hover:scale-110 transition-transform`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">{stat.title}</p>
              <h3 className="text-3xl font-black text-slate-900 mt-1">{stat.value}</h3>
              <p className="text-xs text-slate-500 mt-2 font-medium">{stat.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-3 gap-10">
        <div className="2xl:col-span-2 space-y-8">
          {/* Priority Cases */}
          <div className="police-table-container">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white">
              <div>
                <h3 className="text-lg font-black text-slate-800">Priority Missing Reports</h3>
                <p className="text-sm text-slate-500 mt-0.5">Identify and verify latest reported persons</p>
              </div>
              <button 
                onClick={() => navigate("/police/cases")}
                className="text-sm font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1"
              >
                Expand View <ArrowUpRight size={16} />
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="police-table">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Age</th>
                    <th>Last Location</th>
                    <th>Priority</th>
                    <th>Time Reported</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cases.length > 0 ? (
                    cases.slice(0, 6).map((c, i) => (
                      <tr key={c._id || i} className="hover:bg-slate-50 transition-colors">
                        <td className="font-bold text-slate-900">
                          {c.displayName || c.fullName || `Unknown ${c.gender || ''} (${c.age || '??'} yrs)`}
                        </td>
                        <td>{c.age}</td>
                        <td className="text-slate-600">{c.lastSeenLocation || "Unknown"}</td>
                        <td>
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                            c.age < 12 ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {c.age < 12 ? 'High' : 'Medium'}
                          </span>
                        </td>
                        <td className="text-slate-500 font-bold">
                          {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td>
                          <button 
                            onClick={() => navigate(`/police/case-details/${c._id}`)}
                            className="police-btn police-btn-primary !p-2"
                            title="View Case Details"
                          >
                            <Activity size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-10 text-slate-400 font-medium">
                        No reports found in system.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Verification Widget */}
          <div className="bg-white rounded-[1.5rem] border border-slate-200 p-8 shadow-sm">
             <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <h3 className="text-lg font-black text-slate-800">Field Verification</h3>
                    <p className="text-sm text-slate-500">Quickly check identity against registry</p>
                </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button 
                  onClick={() => navigate("/police/scanner")}
                  className="flex items-center gap-4 p-5 rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all text-left group"
                >
                    <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <Search size={24} />
                    </div>
                    <div>
                        <p className="font-bold text-slate-800">Scanner View</p>
                        <p className="text-xs text-slate-500">Enable camera for auto-match</p>
                    </div>
                </button>
                <button 
                  onClick={() => navigate("/police/registry")}
                  className="flex items-center gap-4 p-5 rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all text-left group"
                >
                    <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <UserCheck size={24} />
                    </div>
                    <div>
                        <p className="font-bold text-slate-800">Manual ID Check</p>
                        <p className="text-xs text-slate-500">Lookup by reference number</p>
                    </div>
                </button>
             </div>
          </div>
        </div>

        {/* Action Sidebar */}
        <div className="space-y-8">
          <div className="bg-[#0f172a] rounded-[2rem] p-8 text-white relative overflow-hidden">
            <div className="relative z-10">
                <h3 className="text-xl font-black mb-1">Unit Status</h3>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6">Badge 8892 • Active Duty</p>
                
                <div className="space-y-4 mb-8">
                    <div className="flex justify-between items-center text-sm font-bold">
                        <span className="text-slate-400">Patrol Area</span>
                        <span>Downtown Sector 4</span>
                    </div>
                    <div className="flex justify-between items-center text-sm font-bold">
                        <span className="text-slate-400">Next Briefing</span>
                        <span>14:00 PM (In 2h)</span>
                    </div>
                </div>

                <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-2xl border border-white/5 w-fit">
                    <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_#10b981]"></div>
                    <span className="text-[10px] font-black tracking-widest">ON DUTY</span>
                </div>
            </div>
            <Activity className="absolute -right-8 -bottom-8 opacity-10 text-white" size={200} />
          </div>

          <div className="bg-white rounded-[1.5rem] border border-slate-200 p-8 shadow-sm">
             <h4 className="text-sm font-black text-slate-800 mb-6 uppercase tracking-widest">Team Bulletin</h4>
             <div className="space-y-5">
                {[
                  { title: "System Update", time: "2h ago", text: "Biometric database sync completed.", color: "bg-blue-500", path: "/police/alerts" },
                  { title: "Urgent Case", time: "4h ago", text: "New high-priority report in Sector 2.", color: "bg-rose-500", path: "/police/alerts" },
                  { title: "Network Info", time: "1d ago", text: "Cloud sync will be down for 5m at midnight.", color: "bg-amber-500", path: "/police/alerts" }
                ].map((item, i) => (
                  <div 
                    key={i} 
                    className="flex gap-4 cursor-pointer hover:translate-x-1 transition-transform"
                    onClick={() => navigate(item.path)}
                  >
                    <div className={`w-1 h-auto ${item.color} rounded-full`}></div>
                    <div>
                        <div className="flex justify-between items-center gap-4">
                            <p className="text-sm font-bold text-slate-800">{item.title}</p>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">{item.time}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 font-medium">{item.text}</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </PoliceLayout>
  );
}
