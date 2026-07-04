import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import { getAllCases, getAllUsers, getSystemLogs } from "../../services/adminService";
import {
  Users, ShieldCheck, FileText, CheckCircle,
  Activity, TrendingUp, Zap, BarChart3,
  AlertTriangle, PieChart, ShieldAlert,
  Server, HardDrive, Cpu, ExternalLink,
  ChevronRight, Loader2, MapPin, Shield, Radio, Monitor
} from "lucide-react";
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart as RechartsBarChart, Bar, XAxis } from "recharts";
import "../../styles/AdminDashboard.css";

// Forensic Components
import CaseMap from "../../components/forensics/CaseMap";
import ImageForensics from "../../components/forensics/ImageForensics";
import TelecomIntercept from "../../components/forensics/TelecomIntercept";
import SocialFootprint from "../../components/forensics/SocialFootprint";
import PhoneLocator from "../../components/forensics/PhoneLocator";
import ActivePoliceMap from "../../components/admin/ActivePoliceMap";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl text-xs border border-slate-700">
        <p className="font-bold uppercase tracking-widest text-[#94a3b8] mb-1">{payload[0].payload.name || payload[0].name}</p>
        <p className="text-xl font-black italic">{payload[0].value} INCIDENTS</p>
      </div>
    );
  }
  return null;
};

const STAT_CONFIGS = [
  { key: "total",     label: "Total Cases",     icon: FileText,    accent: "indigo"  },
  { key: "active",    label: "Active Alerts",   icon: AlertTriangle, accent: "amber"   },
  { key: "verified",  label: "Verified Hit",    icon: ShieldCheck,  accent: "emerald" },
  { key: "resolved",  label: "Closed Cases",    icon: CheckCircle, accent: "blue"    },
  { key: "rejected",  label: "Purged Data",     icon: Users,       accent: "rose"    },
];

// ── Recharts Donut Chart ──────────────────────────────────────
function DonutChart({ segments }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  
  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-slate-200">
        <PieChart size={40} className="opacity-20 mb-2" />
        <p className="text-[10px] font-bold uppercase tracking-widest">Awaiting Data</p>
      </div>
    );
  }

  // Map data specifically for Recharts
  const data = segments.map(seg => ({ name: seg.label, value: seg.value, fill: seg.color }));

  return (
    <div className="flex flex-col items-center w-full">
      <div className="h-64 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsPieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={95}
              paddingAngle={4}
              dataKey="value"
              stroke="none"
              isAnimationActive={true}
              animationBegin={0}
              animationDuration={800}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} style={{ filter: `drop-shadow(0px 8px 16px ${entry.fill}40)` }} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </RechartsPieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-black text-slate-900 italic tracking-tighter">{total}</span>
          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">AGGREGATE</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-3 mt-4 w-full px-2">
        {data.map((s, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full ring-4 ring-slate-50" style={{ background: s.fill }} />
            <div>
              <p className="text-[10px] font-bold text-slate-700 leading-none uppercase tracking-tighter truncate w-24">{s.name}</p>
              <p className="text-[9px] font-bold text-slate-400 mt-0.5">{Math.round((s.value / total) * 100)}% RELATIVE</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Recharts Bar Chart ────────────────────────────────
function BarChart({ cases }) {
  const counts = Array(7).fill(0);
  const now = new Date();
  
  cases.forEach(c => {
    const d = new Date(c.createdAt);
    const diffDays = Math.floor((now - d) / 86400000);
    if (diffDays >= 0 && diffDays < 7) {
      const dayIndex = (new Date().getDay() - diffDays + 7) % 7;
      counts[dayIndex]++;
    }
  });

  const ordered = DAYS.map((day, i) => ({
    name: day,
    value: counts[(i + 1) % 7]
  }));

  return (
    <div className="h-56 mt-4 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={ordered} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} 
            dy={10} 
          />
          <Tooltip 
            content={<CustomTooltip />} 
            cursor={{ fill: 'rgba(99, 102, 241, 0.05)', radius: 12 }} 
          />
          <Bar 
            dataKey="value" 
            fill="var(--admin-primary)" 
            radius={[8, 8, 8, 8]} 
            barSize={32}
            animationBegin={200}
            animationDuration={1000}
            activeBar={{ stroke: '#4f46e5', strokeWidth: 2, fill: '#4f46e5' }}
          />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState({ cases: [], users: [], logs: [] });
  const [caseStats, setCaseStats] = useState({ total: 0, active: 0, verified: 0, resolved: 0, rejected: 0 });
  const [userStats, setUserStats] = useState({ totalAdmins: 0, totalPolice: 0 });
  const [policeUsers, setPoliceUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeForensicTool, setActiveForensicTool] = useState("map");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [casesRes, usersRes, logsRes] = await Promise.all([
          getAllCases(), getAllUsers(), getSystemLogs()
        ]);
        const allCases = casesRes.data || [];
        const allUsers = usersRes.data || [];
        const allLogs  = logsRes.data  || [];

        setData({ cases: allCases, users: allUsers, logs: allLogs });

        const active   = allCases.filter(c => ["pending"].includes(c.verificationStatus)).length;
        const verified = allCases.filter(c => c.verificationStatus === "verified").length;
        const resolved = allCases.filter(c => ["resolved", "matched"].includes(c.verificationStatus)).length;
        const rejected = allCases.filter(c => c.verificationStatus === "rejected").length;

        setCaseStats({ total: allCases.length, active, verified, resolved, rejected });
        const policeList = allUsers.filter(u => u.role === "police");
        setPoliceUsers(policeList);
        setUserStats({
          totalAdmins: allUsers.filter(u => u.role === "admin").length,
          totalPolice: policeList.length,
        });
      } catch (err) {
        console.error("Dashboard Metadata Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const donutSegments = [
    { label: "Pending Alert",  value: caseStats.active,   color: "#f59e0b" },
    { label: "Verified Data", value: caseStats.verified,  color: "#10b981" },
    { label: "Resolved Hit", value: caseStats.resolved,  color: "#6366f1" },
    { label: "Purged Dossier", value: caseStats.rejected,  color: "#ef4444" },
  ].filter(s => s.value > 0);

  if (loading) {
    return (
      <AdminLayout title="Operational Center">
        <div className="flex flex-col items-center justify-center p-32">
          <Loader2 size={48} className="text-purple-500 animate-spin mb-4" />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] animate-pulse">Loading Dashboard</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Administrative Overview">
      <div className="max-w-7xl mx-auto space-y-10 pb-20">
        
        {/* Command Center Header */}
        <div className="bg-[#0f172a] rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden border border-slate-700">
           <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
             <div>
               <h2 className="text-2xl font-bold mb-1 tracking-tight uppercase">Administrative <span className="text-purple-400">Overview</span></h2>
               <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                 <span className="flex items-center gap-2"><Activity size={14} className="text-purple-400 animate-pulse" /> SYSTEM ONLINE</span>
                 <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                 <span className="flex items-center gap-2"><ShieldAlert size={14} /> SECURE DASHBOARD</span>
               </div>
             </div>
             <div className="flex items-center gap-4">
                <div className="text-right">
                   <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Global Uptime</p>
                   <p className="text-sm font-bold tracking-tighter">99.98% OPS</p>
                </div>
                <div className="w-12 h-12 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center text-purple-400">
                   <Server size={24} />
                </div>
             </div>
           </div>
           <Activity className="absolute -right-10 -bottom-10 opacity-5 text-white" size={160} />
        </div>

        {/* ── KPI Grid ─────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {STAT_CONFIGS.map((cfg) => {
            const Icon = cfg.icon;
            const value = caseStats[cfg.key];
            return (
              <div
                key={cfg.key}
                className="workstation-card workstation-card-hover p-5 group relative"
              >
                <div className="flex items-center justify-between mb-4">
                   <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-purple-50 group-hover:text-purple-600 transition-colors">
                      <Icon size={20} />
                   </div>
                   <ChevronRight size={14} className="text-slate-200 group-hover:text-purple-500 transition-all group-hover:translate-x-1" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tracking-tight leading-none mb-1">{value}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{cfg.label}</p>
                <div className="absolute bottom-4 right-6 w-8 h-1 bg-slate-100 rounded-full overflow-hidden">
                   <div className="h-full bg-purple-500 w-2/3 group-hover:w-full transition-all duration-700"></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Main Operations Grid ──────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">

          {/* ── Dashboard Content (2/3) ────────────────── */}
          <div className="xl:col-span-2 space-y-10">

            {/* Live Case Stream */}
            <div className="workstation-card bg-white shadow-xl">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-purple-500/10">
                      <Activity size={20} />
                   </div>
                   <div>
                     <h3 className="text-lg font-bold text-slate-900 tracking-tight uppercase">Live Case Monitor</h3>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Real-time Stream</p>
                   </div>
                </div>
                <button onClick={() => navigate("/admin/reports")} className="btn-workstation-ghost !py-2 !px-4 text-[10px] font-bold tracking-widest flex items-center gap-2">
                   VIEW ALL <ExternalLink size={14} />
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th>Record Details</th>
                      <th>Location Baseline</th>
                      <th>Status</th>
                      <th className="text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.cases.slice(0, 5).map((c, i) => (
                      <tr key={i} className="hover:bg-slate-50/50 cursor-pointer transition-all" onClick={() => navigate("/admin/reports")}>
                        <td>
                           <div className="flex items-center gap-3">
                              <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
                              <p className="text-dossier-name text-xs">{c.fullName}</p>
                           </div>
                           <p className="text-[9px] font-bold text-slate-400 ml-5 mt-0.5 whitespace-nowrap uppercase italic tracking-tighter">Verified Age: {c.age || 'ERR'}</p>
                        </td>
                        <td>
                           <p className="text-xs font-bold text-slate-700 uppercase tracking-tighter flex items-center gap-2">
                              <MapPin size={12} className="text-purple-400" /> {c.lastSeenLocation || "UNLOCATED"}
                           </p>
                        </td>
                        <td>
                           <span className={`badge-workstation ${
                             c.verificationStatus === "verified"  ? "bg-emerald-100 text-emerald-700" :
                             c.verificationStatus === "matched"   ? "bg-purple-100 text-purple-700"  :
                             c.verificationStatus === "resolved"  ? "bg-purple-100 text-purple-700"  :
                             c.verificationStatus === "rejected"  ? "bg-rose-100 text-rose-600"      :
                             "bg-amber-100 text-amber-600"
                           }`}>
                             <Activity size={10} /> {c.verificationStatus || "Pending"}
                           </span>
                        </td>
                        <td className="text-right">
                           <p className="text-[10px] font-bold text-slate-900 uppercase tracking-tighter">{new Date(c.createdAt).toLocaleDateString()}</p>
                           <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{new Date(c.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Analytics HUD */}
            <div className="grid md:grid-cols-2 gap-10">
               {/* Hit Distribution */}
               <div className="workstation-card p-10">
                  <div className="flex items-center gap-4 mb-10">
                     <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                        <PieChart size={20} />
                     </div>
                     <div>
                        <h4 className="text-sm font-bold text-slate-900 tracking-tight uppercase">Hit Distribution</h4>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Verification Status Matrix</p>
                     </div>
                  </div>
                  <DonutChart segments={donutSegments} />
               </div>

               {/* Reporting Velocity */}
               <div className="workstation-card p-10">
                  <div className="flex items-center gap-4 mb-6">
                     <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                        <BarChart3 size={20} />
                     </div>
                     <div>
                        <h4 className="text-sm font-bold text-slate-900 tracking-tight uppercase">Report Velocity</h4>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">7-Day Incident Frequency</p>
                     </div>
                  </div>
                  <BarChart cases={data.cases} />
                  <div className="mt-6 flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                     <TrendingUp size={14} className="text-emerald-500" />
                     <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest leading-none">Positive Data Trend Detected</span>
                  </div>
               </div>
            </div>
            {/* Tactical Intelligence Wing */}
            <div className="workstation-card p-0 overflow-hidden border-2 border-indigo-600/20">
               <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/10">
                        <Monitor size={20} />
                     </div>
                     <div>
                        <h3 className="text-lg font-bold text-slate-900 tracking-tight uppercase">Tactical Intelligence Wing</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Advanced Forensic Analysis Suite</p>
                     </div>
                  </div>
                  <div className="flex bg-slate-200/50 p-1 rounded-xl">
                      {["map", "phone", "intercept", "image", "social"].map(tool => (
                        <button 
                          key={tool}
                          onClick={() => setActiveForensicTool(tool)}
                          className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                            activeForensicTool === tool ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          {tool}
                        </button>
                      ))}
                  </div>
               </div>
               
               <div className="min-h-[450px]">
                  {activeForensicTool === "map" && <CaseMap cases={data.cases} height="450px" />}
                  {activeForensicTool === "intercept" && (
                    <div className="p-6 h-[450px] overflow-y-auto">
                        <TelecomIntercept />
                    </div>
                  )}
                  {activeForensicTool === "phone" && (
                    <div className="p-6 h-[450px] overflow-y-auto">
                        <PhoneLocator />
                    </div>
                  )}
                  {activeForensicTool === "image" && (
                    <div className="p-6 h-[450px] overflow-y-auto">
                        <ImageForensics imageUrl={data.cases[0]?.photo ? (data.cases[0].photo.startsWith('http') ? data.cases[0].photo : `http://localhost:5000${data.cases[0].photo}`) : null} />
                    </div>
                  )}
                  {activeForensicTool === "social" && (
                    <div className="p-6 h-[450px] overflow-y-auto">
                        <SocialFootprint />
                    </div>
                  )}
               </div>
            </div>

            {/* ── Active Police Deployment ─────────────────── */}
            <div className="workstation-card p-0 overflow-hidden border-2 border-blue-600/20">
               <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/10">
                        <Radio size={20} />
                     </div>
                     <div>
                        <h3 className="text-lg font-bold text-slate-900 tracking-tight uppercase">Active Police Deployment</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Officer Positions &amp; Unit IDs</p>
                     </div>
                  </div>
                  <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-widest rounded-xl border border-blue-100 flex items-center gap-2">
                    <Shield size={12} /> {policeUsers.length} Units
                  </span>
               </div>
               <div className="p-6">
                  <ActivePoliceMap policeUsers={policeUsers} />
               </div>
            </div>

          </div>

          {/* ── Sidebar HUD (1/3) ────────────────────── */}
          <div className="space-y-10">
            
            {/* Workforce Overview */}
            <div className="workstation-card p-8">
               <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase mb-6">Workforce Distribution</h3>
               <div className="space-y-6">
                  {[
                    { label: "Admin Cluster", value: userStats.totalAdmins, icon: ShieldCheck, color: "var(--admin-primary)" },
                    { label: "Police Precincts", value: userStats.totalPolice, icon: Users, color: "#10b981" },
                  ].map(u => (
                    <div key={u.label}>
                       <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                             <u.icon size={14} className="text-slate-400" />
                             <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{u.label}</span>
                          </div>
                          <span className="text-xs font-bold italic tracking-tighter" style={{color: u.color}}>{u.value} UNITS</span>
                       </div>
                       <div className="h-1.5 bg-slate-50 rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-1000" style={{background: u.color, width: `${(u.value / Math.max(u.value, 1)) * 100}%`}}></div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            {/* Operational Logs */}
            <div className="workstation-card p-8">
               <div className="flex items-center justify-between mb-8">
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase flex items-center gap-3">
                    <Activity size={16} className="text-purple-500 " /> Secure Logs
                  </h3>
                  <Link to="/admin/logs" className="text-[9px] font-bold text-purple-500 hover:text-purple-700 uppercase tracking-widest underline decoration-2 underline-offset-4">READ ALL</Link>
               </div>
               <div className="space-y-6">
                  {data.logs.slice(0, 5).map((log, i) => (
                    <div key={i} className="flex gap-4 group">
                       <div className="flex flex-col items-center gap-1">
                          <div className={`w-2.5 h-2.5 rounded-full ring-4 ring-slate-50 relative z-10 ${
                            log.type === "Login Success" ? "bg-emerald-500" :
                            log.type === "Critical" ? "bg-rose-500" : "bg-purple-500"
                          }`} />
                          <div className="w-px flex-1 bg-slate-100 group-last:hidden"></div>
                       </div>
                       <div className="min-w-0 pb-4">
                          <p className="text-[11px] font-bold text-slate-900 uppercase tracking-tighter leading-none mb-1.5">{log.type}</p>
                          <p className="text-[10px] font-bold text-slate-400 truncate tracking-tight">{log.details}</p>
                          <p className="text-[8px] font-bold text-slate-300 mt-2 uppercase tracking-widest">{new Date(log.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            {/* System Health HUD */}
            <div className="bg-[#0f172a] rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl"></div>
               <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-8">
                     <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-purple-400">
                        <Cpu size={20} />
                     </div>
                     <div>
                        <h4 className="text-xs font-bold uppercase tracking-widest leading-none">Node Health</h4>
                        <p className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">Instance MPF-01A</p>
                     </div>
                  </div>

                  <div className="space-y-6 mb-8">
                     {[
                       { label: "Core Processing", value: "84%", icon: Cpu },
                       { label: "Identity Memory", value: "42%", icon: HardDrive },
                       { label: "Gateway Uptime", value: "99%", icon: Server },
                     ].map(item => (
                       <div key={item.label} className="space-y-2">
                          <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest">
                             <span className="text-slate-500 flex items-center gap-1.5"><item.icon size={10} /> {item.label}</span>
                             <span className="text-purple-400">{item.value}</span>
                          </div>
                          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                             <div className="h-full bg-purple-500 rounded-full" style={{width: item.value}}></div>
                          </div>
                       </div>
                     ))}
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-white/5 rounded-2xl border border-white/10 w-fit">
                     <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                     <span className="text-[9px] font-bold uppercase tracking-[0.2em]">All Systems Nominal</span>
                  </div>
               </div>
            </div>

          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
