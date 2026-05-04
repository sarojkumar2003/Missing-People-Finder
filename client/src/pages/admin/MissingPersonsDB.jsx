import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import { getAllCases, deleteCase } from "../../services/adminService";
import { 
  Search, 
  Filter, 
  Trash2, 
  MoreVertical, 
  Eye, 
  Calendar, 
  MapPin, 
  User,
  Database,
  RefreshCcw,
  Clock,
  Download
} from "lucide-react";
import "../../styles/AdminDashboard.css";
import useAuth from "../../hooks/useAuth";

const API_URL = "http://localhost:5000";

const statusStyle = (s) => {
  switch (s) {
    case "verified":  return "bg-blue-100 text-blue-700 border-blue-200";
    case "matched":   return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "resolved":  return "bg-indigo-100 text-indigo-700 border-indigo-200";
    case "rejected":  return "bg-red-100 text-red-700 border-red-200";
    case "closed":    return "bg-slate-200 text-slate-600 border-slate-300";
    default:          return "bg-amber-100 text-amber-700 border-amber-200";
  }
};

export default function MissingPersonsDB() {
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  useEffect(() => {
    const fetchCases = async () => {
      setLoading(true);
      try {
        const res = await getAllCases();
        setCases(res.data || []);
      } catch (err) {
        console.error("Failed to fetch database cases:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCases();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Delete this registry entry permanently?")) {
      try {
        await deleteCase(id);
        setCases(cases.filter(c => c._id !== id));
      } catch (err) {
        alert("Failed to delete record.");
      }
    }
  };

  const filteredCases = cases.filter(c => {
    const matchesSearch = c.fullName?.toLowerCase().includes(search.toLowerCase()) ||
                         c.lastSeenLocation?.toLowerCase().includes(search.toLowerCase()) ||
                         c.identifyingMarks?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      categoryFilter === "All" ||
      (categoryFilter === "missing" && c.caseType === "missing") ||
      (categoryFilter === "found"   && c.caseType === "found");
    return matchesSearch && matchesCategory;
  });

  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Age", "Gender", "Case Type", "Status", "Last Seen Location", "Reported On"];
    const rows = filteredCases.map(c => [
      c._id,
      `"${c.fullName || ''}"`,
      c.age || '',
      c.gender || '',
      c.caseType || '',
      c.verificationStatus || '',
      `"${c.lastSeenLocation || ''}"`,
      new Date(c.createdAt).toLocaleDateString("en-IN")
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `registry_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AdminLayout title="Missing Persons Database">
      <div className="bg-white shadow-sm border border-slate-200 rounded-2xl p-6 sm:p-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
              <Database className="text-indigo-600" size={24} />
              Central Registry
            </h1>
            <p className="text-slate-500 text-sm mt-1">Manage and audit the complete missing persons data repository.</p>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-sm font-bold border border-indigo-100">
                {cases.length} Total Records
             </div>
             <button 
               onClick={handleExportCSV} 
               className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition shadow-sm"
             >
               <Download size={16} /> Export CSV
             </button>
          </div>
        </div>

        {/* Database Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Query database by name, description, or traits..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm transition"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <Filter size={16} />
                <span>Category:</span>
             </div>
             <select 
               className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-semibold outline-none focus:ring-1 focus:ring-indigo-500"
               value={categoryFilter}
               onChange={(e) => setCategoryFilter(e.target.value)}
             >
               <option value="All">All Categories</option>
               <option value="missing">Missing Person</option>
               <option value="found">Found Person</option>
             </select>
          </div>
        </div>

        {/* Database Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {loading ? (
             Array(6).fill(0).map((_, i) => (
                <div key={i} className="h-48 bg-slate-50 rounded-2xl animate-pulse border border-slate-100"></div>
             ))
          ) : filteredCases.length > 0 ? (
            filteredCases.map((c) => (
              <div key={c._id} className="group bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md hover:border-indigo-200 transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                        {c.photo ? (
                            <img
                              src={c.photo.startsWith("http") ? c.photo : `${API_URL}${c.photo}`}
                              alt={c.fullName}
                              className="w-full h-full object-cover"
                              onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
                            />
                        ) : null}
                        <div style={{ display: c.photo ? "none" : "flex" }} className="w-full h-full items-center justify-center">
                          <User size={24} className="text-slate-400" />
                        </div>
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 leading-tight">{c.fullName}</h3>
                        <p className="text-xs text-slate-500 font-medium">Age: {c.age || 'N/A'}</p>
                    </div>
                  </div>
                  <button className="p-1.5 text-slate-300 hover:text-slate-600 rounded-lg transform group-hover:scale-110 transition">
                    <MoreVertical size={18} />
                  </button>
                </div>

                <div className="space-y-2.5 mb-4">
                   <div className="flex items-center gap-3 text-xs text-slate-500">
                      <MapPin size={14} className="text-indigo-400" />
                      <span className="truncate">{c.lastSeenLocation || "Location unknown"}</span>
                   </div>
                   <div className="flex items-center gap-3 text-xs text-slate-500">
                      <Calendar size={14} className="text-indigo-400" />
                      <span>Reported: {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" })}</span>
                   </div>
                   {c.updatedAt !== c.createdAt && (
                     <div className="flex items-center gap-3 text-xs text-slate-400">
                        <RefreshCcw size={13} className="text-slate-300" />
                        <span>Updated: {new Date(c.updatedAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit" })}</span>
                     </div>
                   )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                   <div className="flex items-center gap-1.5 flex-wrap">
                     <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                        c.caseType === "found"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                          : "bg-rose-50 text-rose-600 border-rose-200"
                     }`}>
                        {c.caseType === "found" ? "Found" : "Missing"}
                     </span>
                     <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${statusStyle(c.verificationStatus)}`}>
                        {c.verificationStatus || "pending"}
                     </span>
                   </div>
                   <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/cases/${c._id}`)}
                        className="p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 rounded-lg transition"
                        title="View Details"
                      >
                         <Eye size={18} />
                      </button>
                      {currentUser?.isSuperAdmin && (
                      <button 
                        onClick={() => handleDelete(c._id)}
                        className="p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition" 
                        title="Delete Record"
                      >
                         <Trash2 size={18} />
                      </button>
                      )}
                   </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-32 text-center text-slate-400">
                <Database size={48} className="mx-auto mb-4 opacity-20" />
                <p className="text-sm font-medium">No records matching your filters were found in the database.</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
