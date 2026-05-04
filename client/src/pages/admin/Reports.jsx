import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { getAllCases, updateCaseStatus, deleteCase } from "../../services/adminService";
import { 
  Search, Loader2, RefreshCcw, Trash2, Edit, 
  CheckCircle, Clock, FileText, X, ChevronDown, Copy
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import useAuth from "../../hooks/useAuth";

// All valid statuses matching the Case schema enum (lowercase)
const STATUS_OPTIONS = ["pending", "verified", "matched", "resolved", "rejected", "closed"];

const statusStyle = (s) => {
  switch (s) {
    case "verified":  return "bg-blue-100 text-blue-700 border-blue-200";
    case "matched":   return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "resolved":  return "bg-purple-100 text-purple-700 border-purple-200";
    case "rejected":  return "bg-red-100 text-red-700 border-red-200";
    case "closed":    return "bg-slate-200 text-slate-600 border-slate-300";
    default:          return "bg-amber-100 text-amber-700 border-amber-200";
  }
};

export default function Reports() {
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Initialize search term from URL query if present
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [statusFilter, setStatusFilter] = useState("All");

  // Keep search term synced if URL changes via Header search
  useEffect(() => {
    const query = searchParams.get("search");
    if (query !== null) {
      setSearchTerm(query);
    }
  }, [searchParams]);

  // Edit modal state
  const [editingCase, setEditingCase] = useState(null);   // { _id, fullName, verificationStatus }
  const [newStatus, setNewStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => { fetchCases(); }, []);

  const fetchCases = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAllCases();
      setCases(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to load cases");
    } finally {
      setLoading(false);
    }
  };

  const openEdit = (c) => {
    setEditingCase(c);
    setNewStatus(c.verificationStatus || "pending");
    setSaveError("");
  };

  const closeEdit = () => {
    setEditingCase(null);
    setNewStatus("");
    setSaveError("");
  };

  const handleSaveStatus = async () => {
    if (!newStatus) return;
    setSaving(true);
    setSaveError("");
    try {
      await updateCaseStatus(editingCase._id, { verificationStatus: newStatus });
      // Update local state immediately
      setCases(prev =>
        prev.map(c => c._id === editingCase._id ? { ...c, verificationStatus: newStatus } : c)
      );
      closeEdit();
    } catch (err) {
      setSaveError(err.message || "Failed to update. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (caseId) => {
    if (!window.confirm("Are you sure you want to permanently delete this case?")) return;
    try {
      await deleteCase(caseId);
      setCases(cases.filter(c => c._id !== caseId));
    } catch (err) {
      alert("Failed to delete case: " + (err.message || "Unknown error"));
    }
  };

  const stats = {
    total:   cases.length,
    matched: cases.filter(c => c.verificationStatus === "matched" || c.verificationStatus === "verified").length,
    pending: cases.filter(c => !c.verificationStatus || c.verificationStatus === "pending").length,
  };

  const filteredCases = cases.filter(c => {
    const nameStr = c.fullName || "";
    const idStr = c._id || "";
    const matchesSearch =
      nameStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      idStr.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "All" ||
      (c.verificationStatus || "pending") === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  if (loading && cases.length === 0) {
    return (
      <AdminLayout title="Case Management">
        <div className="flex flex-col items-center justify-center p-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4" />
          <p className="text-slate-500 font-medium">Loading case reports...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Case Management Dashboard">

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="workstation-card p-6 flex flex-col">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-purple-50 text-purple-600"><FileText size={20} /></div>
          <p className="text-sm font-medium text-slate-500">Total Reports</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</h3>
        </div>
        <div className="workstation-card p-6 flex flex-col">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-50 text-emerald-600"><CheckCircle size={20} /></div>
          <p className="text-sm font-medium text-slate-500">Verified / Matched</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.matched}</h3>
        </div>
        <div className="workstation-card p-6 flex flex-col">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-50 text-amber-600"><Clock size={20} /></div>
          <p className="text-sm font-medium text-slate-500">Pending Verification</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.pending}</h3>
        </div>
      </div>

      <div className="workstation-card overflow-hidden">
        {error && (
          <div className="m-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 font-medium">
            Error loading data: {error}
          </div>
        )}

        {/* Filters */}
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/30 flex flex-col lg:flex-row justify-between items-center gap-4">
          <div className="flex-1 w-full relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search by name or Case ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 transition"
            />
          </div>
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-purple-300"
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
            <button
              onClick={fetchCases}
              className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition"
              title="Refresh"
            >
              <RefreshCcw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="premium-table w-full">
            <thead>
              <tr>
                <th>Subject Name</th>
                <th>Case ID</th>
                <th>Report Date</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.length > 0 ? filteredCases.map(item => (
                <tr 
                  key={item._id} 
                  onClick={() => navigate(`/cases/${item._id}`)}
                  className="hover:bg-slate-50/80 hover:shadow-sm relative transition-all cursor-pointer group/row"
                >
                  <td className="font-semibold text-slate-800">
                    {item.displayName || item.fullName || "Unknown"}
                    <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                      By: {item.createdBy?.name || "System"}
                    </div>
                  </td>
                  <td 
                    className="font-mono text-xs text-slate-500 relative group/copy cursor-pointer" 
                    title={item._id} 
                    onClick={(e) => { 
                      e.stopPropagation();
                      navigator.clipboard.writeText(item._id); 
                      // Simple visual feedback instead of alert
                      const icon = e.currentTarget.querySelector('svg');
                      if (icon) {
                        const originalColor = icon.style.color;
                        icon.style.color = '#10b981'; // emerald-500
                        setTimeout(() => icon.style.color = originalColor, 1000);
                      }
                    }}
                  >
                    <div className="flex items-center gap-1.5 hover:text-purple-600 transition-colors">
                      {item._id.substring(0, 12)}...
                      <Copy size={12} className="opacity-0 group-hover/copy:opacity-100 transition-opacity" />
                    </div>
                  </td>
                  <td className="text-slate-500 text-sm">{new Date(item.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${statusStyle(item.verificationStatus)}`}>
                      {item.verificationStatus || "pending"}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); openEdit(item); }}
                        className="p-2 text-slate-400 hover:bg-purple-50 hover:text-purple-600 rounded-lg transition"
                        title="Update Status"
                      >
                        <Edit size={16} />
                      </button>
                      {currentUser?.isSuperAdmin && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(item._id); }}
                        className="p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition"
                        title="Delete Case"
                      >
                        <Trash2 size={16} />
                      </button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="py-20 text-center text-slate-400 text-sm italic">
                    No matching reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Edit Status Modal ─────────────────────────────── */}
      {editingCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">

            {/* Header */}
            <div className="flex justify-between items-start mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Update Case Status</h3>
                <p className="text-sm text-slate-400 mt-0.5 font-medium">{editingCase.fullName}</p>
              </div>
              <button onClick={closeEdit} className="p-1.5 hover:bg-slate-100 rounded-lg transition">
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            {/* Current Status */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Current Status</p>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${statusStyle(editingCase.verificationStatus)}`}>
                {editingCase.verificationStatus || "pending"}
              </span>
            </div>

            {/* New Status Select */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Change To</p>
              <div className="relative">
                <select
                  value={newStatus}
                  onChange={e => setNewStatus(e.target.value)}
                  className="w-full appearance-none border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-purple-300 cursor-pointer"
                >
                  {STATUS_OPTIONS.map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
                <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Error */}
            {saveError && (
              <p className="text-xs text-red-600 font-semibold mb-4 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                ⚠ {saveError}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={closeEdit}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveStatus}
                disabled={saving || newStatus === editingCase.verificationStatus}
                className="flex-1 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : null}
                {saving ? "Saving..." : "Save Status"}
              </button>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
}