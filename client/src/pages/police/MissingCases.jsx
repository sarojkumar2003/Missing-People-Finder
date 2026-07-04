import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PoliceLayout from "../../components/police/PoliceLayout";
import { getPoliceCases } from "../../services/policeService";
import { Search, Filter, ChevronRight, Share2 } from "lucide-react";
import "../../styles/PoliceDashboard.css";

export default function MissingCases() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const res = await getPoliceCases();
        setCases(res.data || []);
      } catch (error) {
        console.error("Failed to fetch police cases:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCases();
  }, []);

  const filteredCases = cases.filter(c => {
    const nameStr = c.fullName || "";
    const idStr = c._id || "";
    return nameStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
           idStr.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <PoliceLayout title="Active Reports Registry">
      <div className="space-y-8">
        
        {/* Actions & Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or case ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-700"
            />
          </div>
          <button className="police-btn bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
            <Filter size={18} />
            <span>Advanced Filters</span>
          </button>
        </div>

        {/* Table Container */}
        <div className="police-table-container">
          {loading ? (
            <div className="flex items-center justify-center p-20">
               <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <table className="police-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Full Name</th>
                  <th>Age</th>
                  <th>Last Seen Location</th>
                  <th>Shares</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.length > 0 ? (
                  filteredCases.map((c) => (
                    <tr key={c._id}>
                      <td className="font-mono text-[10px] font-bold text-slate-400">
                        {c._id.substring(0, 12).toUpperCase()}
                      </td>
                      <td className="font-bold text-slate-900">{c.displayName || c.fullName || `Unknown (${c.gender || 'Person'})`}</td>
                      <td>{c.age}</td>
                      <td className="text-slate-500">{c.lastSeenLocation || "N/A"}</td>
                      <td>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-[10px] font-black uppercase">
                          <Share2 size={12} />
                          {c.socialSharing?.totalShares || 0}
                        </span>
                      </td>
                      <td>
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                          c.verificationStatus === 'Matched' ? 'bg-emerald-100 text-emerald-700' : 
                          c.verificationStatus === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {c.verificationStatus || 'Reporting'}
                        </span>
                      </td>
                      <td>
                        <Link 
                          to={`/police/case-details/${c._id}`} 
                          className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-900 hover:text-white transition-all text-xs font-bold w-max"
                        >
                          MANAGE <ChevronRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-slate-400 font-medium">
                      No active cases found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </PoliceLayout>
  );
}
