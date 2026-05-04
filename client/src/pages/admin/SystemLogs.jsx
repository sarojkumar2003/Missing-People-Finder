import { useState, useEffect } from "react";
import { getSystemLogs } from "../../services/adminService";
import { Activity, Search, ServerCrash, Clock, Shield, Download } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";

export default function SystemLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const res = await getSystemLogs();
        setLogs(res.data || []);
      } catch (err) {
        console.error("Failed to fetch system logs", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(
    (log) =>
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      (log.performedBy && log.performedBy.name.toLowerCase().includes(search.toLowerCase()))
  );

  const handleExportCSV = () => {
    const headers = ["Timestamp", "Action", "Details", "Performer", "Email"];
    const rows = filteredLogs.map(log => [
      new Date(log.createdAt).toISOString(),
      `"${log.action || ''}"`,
      `"${(log.details || '').replace(/"/g, '""')}"`,
      `"${log.performedBy?.name || 'System'}"`,
      `"${log.performedBy?.email || 'automated-task@system'}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `system_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AdminLayout title="System Activity Audit">
      <div className="workstation-card p-6 sm:p-8">
        
        {/* Header & Description */}
        <div className="mb-8">
           <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
             <Shield className="text-purple-600" size={24} />
             System Activity Logs
           </h1>
           <p className="text-slate-500 text-sm mt-1">Full audit trail of administrative actions, security events, and system changes.</p>
        </div>

        {/* Search & Statistics Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search by action, details, or performer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition"
            />
          </div>
          <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600">
             <Activity size={16} />
             <span>{filteredLogs.length} Records Found</span>
          </div>
          <button 
             onClick={handleExportCSV} 
             className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition shadow-sm ml-auto md:ml-0"
           >
             <Download size={16} /> Export Logs
          </button>
        </div>

        {/* Logs Table */}
        <div className="overflow-x-auto">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Type / Action</th>
                <th>Event Details</th>
                <th>Performer</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                        <span className="text-sm text-slate-500 font-medium">Fetching secure logs...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="text-slate-400 font-medium whitespace-nowrap">
                       <div className="flex items-center gap-2">
                            <Clock size={14} />
                            {new Date(log.createdAt).toLocaleString()}
                       </div>
                    </td>
                    <td>
                       <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                          log.action.includes("Success") || log.action.includes("Created") 
                            ? "bg-emerald-100 text-emerald-700 border-emerald-200" 
                            : log.action.includes("Failure") || log.action.includes("Deleted")
                            ? "bg-rose-100 text-rose-700 border-rose-200"
                            : "bg-purple-100 text-purple-700 border-purple-200"
                       }`}>
                         {log.action}
                       </span>
                    </td>
                    <td className="text-slate-800 text-sm font-medium">
                      {log.details}
                    </td>
                    <td>
                      <div className="flex flex-col">
                         <span className="font-bold text-slate-700">{log.performedBy?.name || 'System'}</span>
                         <span className="text-[11px] text-slate-400">{log.performedBy?.email || 'automated-task@system'}</span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="py-20 text-center">
                    <div className="flex flex-col items-center justify-center opacity-40">
                        <ServerCrash className="w-12 h-12 mb-3" />
                        <span className="text-sm font-bold">No Activity Recorded</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </AdminLayout>
  );
}
