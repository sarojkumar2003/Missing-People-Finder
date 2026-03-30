import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import { getAllCases, getAllUsers, getSystemLogs } from "../../services/adminService";
import {
  Users, ShieldCheck, FileText, CheckCircle,
  Activity, TrendingUp, Zap, BarChart3,
  AlertTriangle, PieChart
} from "lucide-react";
import "../../styles/AdminDashboard.css";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const STAT_CONFIGS = [
  { key: "total",     label: "Total Cases",     icon: FileText,    from: "#6366f1", to: "#818cf8", bg: "from-indigo-500 to-indigo-400"  },
  { key: "active",    label: "Active / Pending", icon: AlertTriangle, from: "#f59e0b", to: "#fbbf24", bg: "from-amber-500 to-amber-400"  },
  { key: "verified",  label: "Verified",        icon: ShieldCheck, from: "#10b981", to: "#34d399", bg: "from-emerald-500 to-emerald-400" },
  { key: "resolved",  label: "Resolved",        icon: CheckCircle, from: "#3b82f6", to: "#60a5fa", bg: "from-blue-500 to-blue-400"       },
  { key: "rejected",  label: "Rejected",        icon: Users,       from: "#ef4444", to: "#f87171", bg: "from-rose-500 to-rose-400"       },
];

// ── SVG Donut Chart ──────────────────────────────────────
function DonutChart({ segments }) {
  const SIZE = 160;
  const R = 58;
  const cx = SIZE / 2, cy = SIZE / 2;
  const circumference = 2 * Math.PI * R;
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  const [hovered, setHovered] = useState(null);

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-slate-300">
        <PieChart size={40} />
        <p className="text-xs mt-2">No data yet</p>
      </div>
    );
  }

  let offset = 0;
  const slices = segments.map((seg, i) => {
    const pct = seg.value / total;
    const dash = pct * circumference;
    const gap  = circumference - dash;
    const slice = { ...seg, dash, gap, offset, pct };
    offset += dash;
    return slice;
  });

  const active = hovered !== null ? slices[hovered] : null;

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width={SIZE} height={SIZE} className="drop-shadow-sm -rotate-90">
          {/* Track */}
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="#f1f5f9" strokeWidth={18} />
          {slices.map((s, i) => (
            <circle
              key={i}
              cx={cx} cy={cy} r={R}
              fill="none"
              stroke={s.color}
              strokeWidth={hovered === i ? 22 : 18}
              strokeDasharray={`${s.dash} ${s.gap}`}
              strokeDashoffset={-s.offset}
              strokeLinecap="round"
              className="transition-all duration-300 cursor-pointer drop-shadow"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              style={{ filter: hovered !== null && hovered !== i ? "opacity(0.35)" : undefined }}
            />
          ))}
        </svg>

        {/* Centre label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {active ? (
            <>
              <span className="text-2xl font-black" style={{ color: active.color }}>{active.value}</span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-center leading-tight">{active.label}</span>
            </>
          ) : (
            <>
              <span className="text-2xl font-black text-slate-800">{total}</span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Total</span>
            </>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 mt-4 w-full">
        {slices.map((s, i) => (
          <div
            key={i}
            className="flex items-center gap-2 cursor-pointer opacity-80 hover:opacity-100"
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
            <div>
              <p className="text-[10px] font-semibold text-slate-600 leading-none">{s.label}</p>
              <p className="text-[10px] text-slate-400">{s.value} ({Math.round(s.pct * 100)}%)</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Bar Chart (real data) ────────────────────────────────
function BarChart({ cases }) {
  const [hovered, setHovered] = useState(null);

  // Count cases per day of week from createdAt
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

  // Rearrange so Mon=0
  const monOffset = (new Date().getDay() + 6) % 7;
  const ordered = DAYS.map((_, i) => {
    const realDay = (i + 1) % 7; // Mon=1 in JS getDay
    return counts[realDay];
  });

  const maxVal = Math.max(...ordered, 1);

  return (
    <div className="relative h-44">
      {/* Horizontal grid */}
      <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6">
        {[maxVal, Math.round(maxVal * 0.75), Math.round(maxVal * 0.5), Math.round(maxVal * 0.25), 0].map((v, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-[9px] text-slate-300 w-4 text-right leading-none">{v}</span>
            <div className="flex-1 border-t border-dashed border-slate-100" />
          </div>
        ))}
      </div>

      {/* Bars */}
      <div className="absolute bottom-0 left-7 right-0 flex items-end justify-around h-full pb-6 gap-1">
        {ordered.map((count, i) => {
          const heightPct = maxVal > 0 ? (count / maxVal) * 100 : 0;
          const isHovered = hovered === i;
          return (
            <div
              key={i}
              className="flex flex-col items-center gap-1 flex-1 relative"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              {/* Tooltip */}
              {isHovered && (
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-lg whitespace-nowrap z-20">
                  {count} case{count !== 1 ? "s" : ""}
                </div>
              )}
              {/* Glow */}
              {isHovered && count > 0 && (
                <div
                  className="absolute bottom-0 w-full rounded-t-lg blur-md opacity-40"
                  style={{ height: `${heightPct}%`, background: "linear-gradient(to top, #6366f1, #818cf8)" }}
                />
              )}
              {/* Bar */}
              <div
                className="w-full rounded-t-lg cursor-pointer transition-all duration-300"
                style={{
                  height: count > 0 ? `${Math.max(heightPct, 4)}%` : "4%",
                  background: isHovered
                    ? "linear-gradient(to top, #4338ca, #818cf8)"
                    : "linear-gradient(to top, #6366f1, #a5b4fc)",
                  opacity: hovered !== null && !isHovered ? 0.35 : 1,
                  transform: isHovered ? "scaleX(1.1)" : "scaleX(1)",
                }}
              />
              <span className="text-[9px] text-slate-400 font-medium">{DAYS[i]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState({ cases: [], users: [], logs: [] });
  const [caseStats, setCaseStats] = useState({ total: 0, active: 0, verified: 0, resolved: 0, rejected: 0 });
  const [userStats, setUserStats] = useState({ totalAdmins: 0, totalPolice: 0 });
  const [loading, setLoading] = useState(true);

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
        setUserStats({
          totalAdmins: allUsers.filter(u => u.role === "admin").length,
          totalPolice: allUsers.filter(u => u.role === "police").length,
        });
      } catch (err) {
        console.error("Dashboard Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // Donut segments
  const donutSegments = [
    { label: "Pending",  value: caseStats.active,   color: "#f59e0b" },
    { label: "Verified", value: caseStats.verified,  color: "#10b981" },
    { label: "Resolved", value: caseStats.resolved,  color: "#3b82f6" },
    { label: "Rejected", value: caseStats.rejected,  color: "#ef4444" },
  ].filter(s => s.value > 0);

  if (loading) {
    return (
      <AdminLayout title="Overview">
        <div className="flex items-center justify-center p-20">
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Zap size={18} className="text-indigo-600" />
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Overview Dashboard">

      {/* ── KPI Stat Cards ─────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {STAT_CONFIGS.map((cfg) => {
          const Icon = cfg.icon;
          const value = caseStats[cfg.key];
          return (
            <Link
              key={cfg.key}
              to="/admin/reports"
              className="relative bg-white rounded-2xl border border-slate-100 shadow-sm p-5 overflow-hidden group hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 block"
            >
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${cfg.bg} rounded-t-2xl`} />
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ background: `linear-gradient(135deg, ${cfg.from}22, ${cfg.to}44)` }}
              >
                <Icon size={18} style={{ color: cfg.from }} />
              </div>
              <p className="text-3xl font-black text-slate-900 leading-none mb-1">{value}</p>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{cfg.label}</p>
              <div
                className="absolute -right-5 -bottom-5 w-20 h-20 rounded-full opacity-0 group-hover:opacity-10 transition-opacity duration-300"
                style={{ background: `radial-gradient(circle, ${cfg.from}, transparent)` }}
              />
            </Link>
          );
        })}
      </div>

      {/* ── Main Grid ──────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* ── Left 2/3 ────────────────────────────────── */}
        <div className="xl:col-span-2 space-y-6">

          {/* Recent Cases Table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-800">Recent Cases</h3>
                <p className="text-xs text-slate-400 mt-0.5">Latest missing person reports</p>
              </div>
              <Link
                to="/admin/reports"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition"
              >
                View All →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    {["Name", "Age", "Location", "Status", "Date"].map(h => (
                      <th key={h} className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.cases.slice(0, 6).map((c, i) => (
                    <tr
                      key={i}
                      onClick={() => navigate("/admin/reports")}
                      className="hover:bg-indigo-50/50 transition-colors cursor-pointer"
                    >
                      <td className="px-5 py-3.5 font-semibold text-slate-800 whitespace-nowrap">{c.fullName}</td>
                      <td className="px-5 py-3.5 text-slate-500">{c.age}</td>
                      <td className="px-5 py-3.5 text-slate-500 max-w-[130px] truncate">{c.lastSeenLocation || "Unknown"}</td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          c.verificationStatus === "verified"  ? "bg-emerald-100 text-emerald-700" :
                          c.verificationStatus === "matched"   ? "bg-blue-100 text-blue-700"    :
                          c.verificationStatus === "resolved"  ? "bg-blue-100 text-blue-700"    :
                          c.verificationStatus === "rejected"  ? "bg-red-100 text-red-600"      :
                          "bg-amber-100 text-amber-700"
                        }`}>
                          {c.verificationStatus || "Pending"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-400 text-xs whitespace-nowrap">
                        {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" })}
                      </td>
                    </tr>
                  ))}
                  {data.cases.length === 0 && (
                    <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-400 text-sm">No cases found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Two charts side by side ──────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Donut Chart – Case Breakdown */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                  <PieChart size={16} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Case Breakdown</h3>
                  <p className="text-[10px] text-slate-400">By verification status</p>
                </div>
              </div>
              <DonutChart segments={donutSegments} />
            </div>

            {/* Bar Chart – Daily reports */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                    <BarChart3 size={16} className="text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Daily Reports</h3>
                    <p className="text-[10px] text-slate-400">Cases filed this week</p>
                  </div>
                </div>
              </div>
              <BarChart cases={data.cases} />
              <div className="flex items-center gap-2 mt-3 text-xs text-emerald-600 font-bold">
                <TrendingUp size={12} /> Cases filed last 7 days
              </div>
            </div>
          </div>

        </div>

        {/* ── Right Sidebar ──────────────────────────── */}
        <div className="space-y-6">

          {/* User Stats */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-slate-700 mb-4">User Overview</h3>
            <div className="space-y-3">
              {[
                { label: "Administrators", value: userStats.totalAdmins, color: "#6366f1", max: Math.max(userStats.totalAdmins, userStats.totalPolice, 1) },
                { label: "Police Officers", value: userStats.totalPolice, color: "#10b981", max: Math.max(userStats.totalAdmins, userStats.totalPolice, 1) },
              ].map(row => (
                <div key={row.label}>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>{row.label}</span>
                    <span style={{ color: row.color }}>{row.value}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${(row.value / row.max) * 100}%`, background: row.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Activity size={15} className="text-indigo-500" />
              Recent Activity
            </h3>
            <div className="space-y-4">
              {data.logs.slice(0, 6).map((log, i) => (
                <div key={i} className="flex gap-3 relative">
                  {i < 5 && <div className="absolute left-2 top-5 bottom-[-16px] w-px bg-slate-100" />}
                  <div className={`w-4 h-4 rounded-full mt-0.5 flex-shrink-0 z-10 ring-2 ring-white ${
                    log.type === "Login Success" ? "bg-emerald-400" :
                    log.type === "Critical"      ? "bg-rose-500"   : "bg-indigo-400"
                  }`} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-700 truncate">{log.type}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-1">{log.details}</p>
                    <p className="text-[10px] text-slate-300 mt-0.5">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))}
              {data.logs.length === 0 && <p className="text-xs text-slate-400 text-center py-4">No activity yet</p>}
            </div>
            <Link
              to="/admin/logs"
              className="w-full mt-4 py-2 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 rounded-xl transition block text-center"
            >
              View All Logs
            </Link>
          </div>

          {/* System Health */}
          <div
            className="relative rounded-2xl p-5 text-white overflow-hidden"
            style={{ background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)" }}
          >
            <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/5" />
            <div className="absolute -bottom-5 -left-5 w-24 h-24 rounded-full bg-white/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <Zap size={16} className="text-yellow-300" />
                <h3 className="font-bold text-sm">System Health</h3>
              </div>
              <div className="space-y-2.5 mb-4">
                {[
                  { label: "API Response",  value: 98  },
                  { label: "DB Uptime",     value: 100 },
                  { label: "Auth Nodes",    value: 95  },
                ].map(m => (
                  <div key={m.label}>
                    <div className="flex justify-between text-[10px] font-semibold mb-1">
                      <span className="text-indigo-200">{m.label}</span>
                      <span>{m.value}%</span>
                    </div>
                    <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${m.value}%`, background: "linear-gradient(to right, #34d399, #6ee7b7)" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold bg-white/15 w-fit px-3 py-1.5 rounded-full">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                ALL SYSTEMS OPERATIONAL
              </div>
            </div>
          </div>

        </div>
      </div>
    </AdminLayout>
  );
}