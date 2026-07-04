import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PoliceLayout from "../../components/police/PoliceLayout";
import { 
  Shield, 
  User, 
  MapPin, 
  Calendar, 
  Clock, 
  AlertCircle,
  CheckCircle2,
  FileText,
  Camera,
  MessageSquare,
  ArrowLeft,
  ChevronRight,
  Fingerprint,
  Printer,
  Share2
} from "lucide-react";
import { getPoliceCaseById, updateCaseStatus as apiUpdateStatus } from "../../services/policeService";
import MissingPoster from "../../components/MissingPoster";

const API_URL = "http://localhost:5000";
const getPhotoUrl = (photo) => photo ? (photo.startsWith("http") ? photo : `${API_URL}${photo}`) : null;
const SHARE_LABELS = {
  native: "Device Share",
  whatsapp: "WhatsApp",
  facebook: "Facebook",
  twitter: "X",
  copy: "Copied Link",
  other: "Other",
};

export default function CaseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remarks, setRemarks] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchCaseDetails();
  }, [id]);

  const fetchCaseDetails = async () => {
    try {
      const res = await getPoliceCaseById(id);
      setCaseData(res.data);
    } catch (error) {
      console.error("Failed to fetch case details", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    setIsUpdating(true);
    setStatusMsg({ type: "", text: "" });
    try {
      await apiUpdateStatus(id, { status: newStatus, remarks });
      setStatusMsg({ type: "success", text: `Case status successfully updated to ${newStatus}.` });
      fetchCaseDetails();
      setRemarks("");
    } catch (error) {
      setStatusMsg({ type: "error", text: error.message || "Failed to update status." });
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return (
    <PoliceLayout>
      <div className="p-20 text-center font-black text-slate-400 tracking-[0.2em] italic">
        DECRYPTING TACTICAL CASE DATA...
      </div>
    </PoliceLayout>
  );

  if (!caseData) return (
    <PoliceLayout>
      <div className="p-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900">CASE FILE NOT FOUND</h2>
        <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 font-bold">Return to Hub</button>
      </div>
    </PoliceLayout>
  );

  const handleGeneratePDF = () => {
    window.print();
  };

  return (
    <PoliceLayout>
      <MissingPoster caseData={caseData} />
      <div className="p-8 max-w-7xl mx-auto print:hidden">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 font-bold text-sm mb-6 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft size={16} /> BACK TO OPERATIONS HUB
        </button>

        <header className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="px-3 py-1 bg-slate-900 text-slate-400 font-mono text-[10px] rounded-md tracking-tighter">
                ID: {caseData._id.toUpperCase()}
              </span>
              <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                caseData.verificationStatus === "verified" ? "text-blue-600 bg-blue-50 border-blue-100" :
                caseData.verificationStatus === "resolved" ? "text-emerald-600 bg-emerald-50 border-emerald-100" :
                "text-amber-600 bg-amber-50 border-amber-100"
              }`}>
                {caseData.verificationStatus}
              </span>
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none mb-2">
              {caseData.displayName || caseData.fullName || `Unknown ${caseData.gender || 'Person'} (${caseData.age || '??'} yrs)`}
            </h1>
            <p className="text-slate-500 font-medium flex items-center gap-2 italic">
              <Shield size={14} /> Official {caseData.caseType} Person Registry
            </p>
          </div>

          <div className="flex gap-3">
             <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Assigned Unit</p>
                <div className="flex items-center gap-2">
                   <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                    <Shield size={16} />
                  </div>
                  <span className="font-bold text-slate-700">{caseData.assignedPolice?.name || "UNASSIGNED"}</span>
                </div>
             </div>
          </div>
        </header>

        {statusMsg.text && (
          <div className={`mb-8 p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 ${
            statusMsg.type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-red-50 border-red-200 text-red-700"
          }`}>
            <AlertCircle size={20} />
            <span className="font-bold text-sm tracking-wide">{statusMsg.text}</span>
          </div>
        )}



        <div className="grid lg:grid-cols-12 gap-8">
          {/* Main Case Evidence */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm shadow-slate-200/50">
               <div className="grid md:grid-cols-2">
                  <div className="aspect-[3/4] bg-slate-50 border-r border-slate-100 relative group">
                    <img 
                       src={getPhotoUrl(caseData.photo)}
                      alt="Subject Evidence" 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      onError={(e) => { 
                        e.target.onerror = null; 
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(caseData.displayName || caseData.fullName || 'U')}&background=e2e8f0&color=64748b&bold=true&size=512`; 
                      }}
                     />
                    <div className="absolute top-4 left-4 p-2 bg-black/40 backdrop-blur-md rounded-lg text-white text-[10px] font-mono tracking-tighter uppercase">
                      Forensic Visual Capture
                    </div>
                  </div>
                  
                  <div className="p-10 space-y-8">
                    <section>
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                        <User size={14} /> Subject Parameters
                      </h3>
                      <div className="grid grid-cols-2 gap-y-6">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Age</p>
                          <p className="font-black text-slate-900 text-lg">{caseData.age} Years</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Gender</p>
                          <p className="font-black text-slate-900 text-lg uppercase">{caseData.gender}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Height</p>
                          <p className="font-bold text-slate-700">{caseData.height || "N/A"}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Weight</p>
                          <p className="font-bold text-slate-700">{caseData.weight || "N/A"}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Complexion</p>
                          <p className="font-bold text-slate-700">{caseData.complexion || "N/A"}</p>
                        </div>
                      </div>
                    </section>

                    <section>
                       <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                        <Fingerprint size={14} /> Distinguishing Marks
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed font-medium bg-slate-50 p-4 rounded-xl border border-slate-100">
                        {caseData.identifyingMarks || "No distinct forensic markers recorded."}
                      </p>
                    </section>

                    <section>
                       <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                        <MapPin size={14} /> Incident Context
                      </h3>
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500 shrink-0">
                            <MapPin size={16} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Recovery / Last Seen</p>
                            <p className="text-sm font-bold text-slate-900">{caseData.locationFound || caseData.lastSeenLocation}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500 shrink-0">
                            <Calendar size={16} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Chronological Log</p>
                            <p className="text-sm font-bold text-slate-900">
                              {new Date(caseData.lastSeenDate || caseData.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
               </div>
            </div>

            <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-slate-900/30">
               <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                <FileText size={16} /> Tactical Disposition & Actions
              </h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-3 ml-1">Case Remarks / Disposition Note</label>
                  <textarea 
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter professional remarks, evidence notes, or disposition details..."
                    className="w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 text-sm text-white placeholder:text-slate-600 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all resize-none font-medium"
                    rows="3"
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <button 
                    onClick={() => handleStatusUpdate("verified")}
                    disabled={isUpdating}
                    className="flex flex-col items-center gap-2 p-4 bg-blue-600/10 border border-blue-500/30 rounded-2xl hover:bg-blue-600 transition-all text-blue-400 hover:text-white group"
                  >
                    <Shield size={20} className="group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Verify</span>
                  </button>
                  <button 
                    onClick={() => handleStatusUpdate("matched")}
                    disabled={isUpdating}
                    className="flex flex-col items-center gap-2 p-4 bg-amber-600/10 border border-amber-500/30 rounded-2xl hover:bg-amber-600 transition-all text-amber-400 hover:text-white group"
                  >
                    <CheckCircle2 size={20} className="group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Match</span>
                  </button>
                  <button 
                    onClick={() => handleStatusUpdate("resolved")}
                    disabled={isUpdating}
                    className="flex flex-col items-center gap-2 p-4 bg-emerald-600/10 border border-emerald-500/30 rounded-2xl hover:bg-emerald-600 transition-all text-emerald-400 hover:text-white group"
                  >
                    <AlertCircle size={20} className="group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Resolve</span>
                  </button>
                  <button 
                    onClick={() => handleStatusUpdate("rejected")}
                    disabled={isUpdating}
                    className="flex flex-col items-center gap-2 p-4 bg-red-600/10 border border-red-500/30 rounded-2xl hover:bg-red-600 transition-all text-red-400 hover:text-white group"
                  >
                    <Shield size={20} className="rotate-180 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Reject</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Registry Context */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm">
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Shield size={16} /> Registry Integrity
              </h3>
              
              <div className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 italic text-xs text-slate-500 leading-relaxed">
                  "This record is protected by constitutional law enforcement protocols. All access is logged and audited for forensic integrity."
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-bold uppercase tracking-widest">Jurisdiction</span>
                    <span className="text-slate-900 font-black tracking-tight">{caseData.jurisdiction || "CENTRAL"}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-bold uppercase tracking-widest">Data Origin</span>
                    <span className="text-slate-900 font-black tracking-tight uppercase">{caseData.caseType} UNIT ENTRY</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-bold uppercase tracking-widest">Log Retention</span>
                    <span className="text-slate-900 font-black tracking-tight">FOREVER</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm overflow-hidden relative">
               <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rotate-12 translate-x-12 -translate-y-12" />
               
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2 relative z-10">
                <MessageSquare size={16} /> Family Intelligence
              </h3>
              
              <div className="space-y-6 relative z-10">
                {caseData.familyContact ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Point of Contact</p>
                      <p className="text-sm font-black text-slate-900">{caseData.familyContact.name}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Direct Line</p>
                      <p className="text-sm font-black text-blue-600 underline font-mono">{caseData.familyContact.phone}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Verified Address</p>
                      <p className="text-xs font-medium text-slate-600 leading-relaxed italic">
                        {caseData.familyContact.address}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <AlertCircle size={32} className="mx-auto text-slate-200 mb-2" />
                    <p className="text-xs font-bold text-slate-400 uppercase">No contact intelligence available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Reporter Intelligence */}
            {caseData.reporterName && (
              <div className="bg-slate-50 border border-slate-200 rounded-[2rem] p-8 shadow-inner relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rotate-45 translate-x-10 -translate-y-10" />
                <h3 className="text-[10px] font-black text-rose-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2 relative z-10">
                  <AlertCircle size={16} /> Anonymous Informant
                </h3>
                <div className="space-y-3 relative z-10">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Reporter Submits As</p>
                    <p className="text-sm font-black text-slate-700">{caseData.reporterName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Contact Backchannel</p>
                    <p className="text-sm font-mono font-bold text-rose-600">{caseData.reporterPhone || "NO_NUMBER_GIVEN"}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Share2 size={16} /> Social Post Tracking
              </h3>

              <div className="flex items-end justify-between mb-6">
                <div>
                  <p className="text-4xl font-black text-slate-900">
                    {caseData.socialSharing?.totalShares || 0}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    Total Shares
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Last Shared
                  </p>
                  <p className="text-xs font-black text-slate-700">
                    {caseData.socialSharing?.lastSharedAt
                      ? new Date(caseData.socialSharing.lastSharedAt).toLocaleString()
                      : "Not yet shared"}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {Object.entries(SHARE_LABELS).map(([platform, label]) => (
                  <div key={platform} className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-500">{label}</span>
                    <span className="font-black text-slate-900">
                      {caseData.socialSharing?.platforms?.[platform] || 0}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">
                  Recent Activity
                </p>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {(caseData.socialSharing?.shareEvents || []).slice(-6).reverse().map((event) => (
                    <div key={event._id || `${event.platform}-${event.sharedAt}`} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                      <span className="font-bold text-slate-600">
                        {SHARE_LABELS[event.platform] || "Other"}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {new Date(event.sharedAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {(!caseData.socialSharing?.shareEvents || caseData.socialSharing.shareEvents.length === 0) && (
                    <p className="text-xs font-bold text-slate-300 uppercase">No social shares recorded</p>
                  )}
                </div>
              </div>
            </div>


            <button 
              onClick={handleGeneratePDF}
              className="w-full py-5 bg-white border border-slate-200 rounded-xl text-slate-900 font-bold text-sm hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center gap-3"
            >
              <Printer size={18} /> Print Official Poster
            </button>
          </div>
        </div>
      </div>
    </PoliceLayout>
  );
}
