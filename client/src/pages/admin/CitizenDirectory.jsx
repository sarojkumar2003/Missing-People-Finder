import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { getAllCitizens, deleteCitizenRecord, updateCitizenRecord } from "../../services/adminService";
import { 
  Users, 
  Search, 
  MapPin, 
  Phone, 
  Calendar, 
  Fingerprint, 
  Camera, 
  Edit3,
  Trash2,
  ArrowUpDown,
  User,
  CreditCard,
  ShieldAlert,
  Loader2,
  X,
  Save,
  Activity
} from "lucide-react";
import { toast } from "react-hot-toast";
import "../../styles/AdminDashboard.css";

export default function CitizenDirectory() {
  const [citizens, setCitizens] = useState([]);
  const [filteredCitizens, setFilteredCitizens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  // Edit Modal States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCitizen, setEditingCitizen] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchCitizens();
  }, []);

  useEffect(() => {
    const filtered = citizens.filter(citizen => 
      citizen.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (citizen.aadhaarNumber && citizen.aadhaarNumber.includes(searchTerm)) ||
      citizen.contactNumber.includes(searchTerm) ||
      citizen.address.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCitizens(filtered);
  }, [searchTerm, citizens]);

  const fetchCitizens = async () => {
    try {
      setLoading(true);
      const res = await getAllCitizens();
      setCitizens(res.data);
      setFilteredCitizens(res.data);
    } catch (error) {
      toast.error("Failed to load identity repository.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`CRITICAL ACTION: Are you sure you want to PERMANENTLY delete the forensic record for ${name}? This cannot be undone.`)) {
      try {
        await deleteCitizenRecord(id);
        toast.success("Identity record purged successfully.");
        fetchCitizens(); // Refresh list
      } catch (error) {
        toast.error(error.message || "Failed to delete record.");
      }
    }
  };

  const handleEditClick = (citizen) => {
    setEditingCitizen({ ...citizen });
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      setIsUpdating(true);
      await updateCitizenRecord(editingCitizen._id, editingCitizen);
      toast.success("Citizen baseline updated successfully.");
      setIsEditModalOpen(false);
      fetchCitizens(); // Refresh list
    } catch (error) {
      toast.error(error.message || "Update failed.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSort = (field) => {
    const order = sortBy === field && sortOrder === "asc" ? "desc" : "asc";
    setSortBy(field);
    setSortOrder(order);
    
    const sorted = [...filteredCitizens].sort((a, b) => {
      if (a[field] < b[field]) return order === "asc" ? -1 : 1;
      if (a[field] > b[field]) return order === "asc" ? 1 : -1;
      return 0;
    });
    setFilteredCitizens(sorted);
  };

  const API_BASE = window.location.origin.replace(":5173", ":5000").replace(":5174", ":5000").replace(":3000", ":5000").replace(":5175", ":5000");

  const formatImageUrl = (url) => {
    if (!url) return "";
    if (url.startsWith('http')) return url;
    const cleanPath = url.replace(/\\/g, '/');
    return `${API_BASE}/${cleanPath}`;
  };

  return (
    <AdminLayout title="Identity Directory">
      <div className="max-w-7xl mx-auto space-y-10 pb-20">
        
        {/* Secure Workstation Header */}
        <div className="bg-[#0f172a] rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden border border-slate-700">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-1 tracking-tight uppercase">Citizen <span className="text-purple-400">Directory</span></h2>
              <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                <span className="flex items-center gap-2"><Activity size={14} className="text-purple-400 animate-pulse" /> SYSTEM ONLINE</span>
                <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                <span className="flex items-center gap-2"><Users size={14} /> {citizens.length} RECORDS</span>
              </div>
            </div>
            <div className="relative group min-w-[340px]">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-400 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="SEARCH CITIZENS..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-14 pr-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white focus:bg-white/10 focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/10 outline-none transition-all font-bold text-xs tracking-widest placeholder:text-slate-600"
              />
            </div>
          </div>
          <ShieldAlert className="absolute -right-6 -bottom-6 opacity-5 text-white" size={160} />
        </div>

        {/* Directory Card */}
        <div className="workstation-card shadow-2xl">
          {loading ? (
             <div className="flex flex-col items-center justify-center py-32">
                <Loader2 size={48} className="text-purple-500 animate-spin mb-4" />
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] animate-pulse">Syncing Master Database</p>
             </div>
          ) : filteredCitizens.length === 0 ? (
             <div className="flex flex-col items-center justify-center py-32 text-center">
                <Search size={64} className="text-slate-100 mb-6" />
                <h3 className="text-xl font-bold text-slate-800 tracking-tight">NO RECORDS FOUND</h3>
                <p className="text-slate-500 text-sm mt-2 max-w-xs">No records found matching the search criteria. Please adjust your search terms.</p>
             </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="premium-table">
                <thead>
                  <tr>
                    <th>
                      <button onClick={() => handleSort("fullName")} className="flex items-center gap-2 hover:text-purple-600 transition">
                        Citizen Detail <ArrowUpDown size={12} />
                      </button>
                    </th>
                    <th>Identification Status</th>
                    <th>Address & Contact</th>
                    <th>
                      <button onClick={() => handleSort("createdAt")} className="flex items-center gap-2 hover:text-purple-600 transition whitespace-nowrap">
                        Registered <ArrowUpDown size={12} />
                      </button>
                    </th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCitizens.map((citizen) => (
                    <tr key={citizen._id}>
                      <td>
                        <div className="flex items-center gap-5">
                          <div className="w-14 h-14 rounded-2xl bg-slate-50 overflow-hidden border-2 border-slate-100 flex items-center justify-center text-slate-300 shadow-inner group relative">
                             {citizen.photoImage ? (
                               <img 
                                 src={formatImageUrl(citizen.photoImage)} 
                                 alt={citizen.fullName} 
                                 className="w-full h-full object-cover transition-all duration-500"
                               />
                             ) : (
                               <User size={24} />
                             )}
                             <div className="absolute inset-0 border-[6px] border-white/20"></div>
                          </div>
                          <div>
                            <p className="text-dossier-name text-base">{citizen.fullName}</p>
                            <div className="flex items-center gap-2 mt-1">
                               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{citizen.gender}</span>
                               <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{citizen.dateOfBirth ? new Date(citizen.dateOfBirth).toLocaleDateString() : 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="space-y-3">
                           {citizen.aadhaarNumber && (
                              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-900 tracking-wider">
                                 <CreditCard size={14} className="text-purple-500" /> {citizen.aadhaarNumber}
                              </div>
                           )}
                           <div className="flex gap-2">
                              <span className={`badge-workstation ${citizen.fingerprintImage ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                                 <Fingerprint size={10} /> BIO-SCAN
                              </span>
                              <span className={`badge-workstation ${citizen.photoImage ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-400'}`}>
                                 <Camera size={10} /> OPTICAL
                              </span>
                           </div>
                        </div>
                      </td>
                      <td>
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                            <Phone size={12} className="text-purple-400" /> {citizen.contactNumber}
                          </p>
                          <p className="text-[11px] font-bold text-slate-500 flex items-start gap-2 max-w-[220px] italic leading-relaxed">
                            <MapPin size={12} className="text-slate-400 shrink-0 mt-0.5" /> {citizen.address}
                          </p>
                        </div>
                      </td>
                      <td>
                        <p className="text-[10px] font-bold text-slate-900 uppercase tracking-tighter">{new Date(citizen.createdAt).toLocaleDateString()}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{new Date(citizen.createdAt).toLocaleTimeString()}</p>
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1">
                           <button 
                             onClick={() => handleEditClick(citizen)}
                             className="p-3 hover:bg-slate-100 rounded-2xl transition-all text-slate-400 hover:text-purple-600"
                           >
                             <Edit3 size={18} />
                           </button>
                           <button 
                             onClick={() => handleDelete(citizen._id, citizen.fullName)}
                             className="p-3 hover:bg-rose-50 rounded-2xl transition-all text-slate-400 hover:text-rose-600"
                           >
                             <Trash2 size={18} />
                           </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Edit Identity Modal */}
        {isEditModalOpen && (
          <div className="premium-modal-overlay">
             <div className="premium-modal max-w-2xl">
                <div className="bg-[#0f172a] p-8 text-white flex items-center justify-between border-b border-slate-700">
                   <div>
                      <h3 className="text-xl font-bold tracking-tighter uppercase">Modify <span className="text-purple-400">Record</span></h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Update record details below</p>
                   </div>
                   <button onClick={() => setIsEditModalOpen(false)} className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition">
                      <X size={20} />
                   </button>
                </div>
                
                <form onSubmit={handleUpdate} className="p-10 space-y-8 bg-white">
                   <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Full Legal Name</label>
                         <input 
                           type="text" 
                           value={editingCitizen.fullName}
                           onChange={(e) => setEditingCitizen({...editingCitizen, fullName: e.target.value})}
                           className="input-workstation"
                           required
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Universal Identity (Aadhaar)</label>
                         <input 
                           type="text" 
                           value={editingCitizen.aadhaarNumber}
                           onChange={(e) => setEditingCitizen({...editingCitizen, aadhaarNumber: e.target.value})}
                           className="input-workstation"
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Contact Handle</label>
                         <input 
                           type="text" 
                           value={editingCitizen.contactNumber}
                           onChange={(e) => setEditingCitizen({...editingCitizen, contactNumber: e.target.value})}
                           className="input-workstation"
                           required
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Birth Timeline</label>
                         <input 
                           type="date" 
                           value={editingCitizen.dateOfBirth ? new Date(editingCitizen.dateOfBirth).toISOString().split('T')[0] : ''}
                           onChange={(e) => setEditingCitizen({...editingCitizen, dateOfBirth: e.target.value})}
                           className="input-workstation"
                         />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                         <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Registered Residence Address</label>
                         <textarea 
                           value={editingCitizen.address}
                           onChange={(e) => setEditingCitizen({...editingCitizen, address: e.target.value})}
                           className="input-workstation min-h-[100px] resize-none"
                           required
                         />
                      </div>
                   </div>

                   <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-100">
                      <button 
                        type="button"
                        onClick={() => setIsEditModalOpen(false)}
                        className="btn-workstation btn-workstation-ghost"
                      >
                         ABORT
                      </button>
                      <button 
                        type="submit"
                        disabled={isUpdating}
                        className="btn-workstation btn-workstation-primary px-10"
                      >
                         {isUpdating ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> SAVE CHANGES</>}
                      </button>
                   </div>
                </form>
             </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
