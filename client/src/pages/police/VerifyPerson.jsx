import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PoliceLayout from "../../components/police/PoliceLayout";
import { getPoliceCaseById, verifyCaseStatus } from "../../services/policeService";
import { ShieldAlert, CheckCircle, XCircle, ArrowLeft, MapPin, Calendar, User } from "lucide-react";
import "../../styles/PoliceDashboard.css";

const API_URL = "http://localhost:5000";
const getPhotoUrl = (photo) => photo ? (photo.startsWith("http") ? photo : `${API_URL}${photo}`) : null;

export default function VerifyPerson() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        // Fallback for demo if id is not present or failed
        const res = await getPoliceCaseById(id || "65f123456789");
        setPerson(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleAction = async (status) => {
    if (!id) return alert("Invalid Case ID");
    try {
      await verifyCaseStatus(id, { status });
      alert(`Case successfully marked as ${status}`);
      navigate("/police/cases");
    } catch (err) {
       alert("Action failed. Check console for details.");
    }
  };

  if (loading) return <PoliceLayout><div className="flex items-center justify-center p-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div></PoliceLayout>;

  return (
    <PoliceLayout title="Identity Verification Terminal">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-blue-700 font-bold transition-colors mb-4"
        >
          <ArrowLeft size={20} />
          Back to Registry
        </button>

        <div className="grid lg:grid-cols-5 gap-10">
          
          {/* Identity Evidence */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visual Evidence</span>
                    <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-black">HIGH MATCH</span>
                </div>
                <div className="aspect-square bg-slate-100 flex items-center justify-center relative group">
                  {person?.photo ? (
                    <img src={getPhotoUrl(person.photo)} alt="Person" className="w-full h-full object-cover"
                      onError={e => { e.target.style.display="none"; }} />
                  ) : (
                    <div className="text-slate-300 transform transition-transform group-hover:scale-110">
                        <User size={120} strokeWidth={1} />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-blue-900/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
            </div>
            
            <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-500/20">
                <div className="flex items-center gap-3 mb-4">
                    <ShieldAlert size={24} />
                    <h4 className="font-black">Forensic Insight</h4>
                </div>
                <p className="text-sm text-blue-100 leading-relaxed font-medium">
                    Initial AI scan indicates 94.2% match with the reported profile. Physical markers correlate with current biometric data.
                </p>
            </div>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-3 space-y-8">
            <div className="bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm">
                <div className="flex justify-between items-start mb-10">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900">{person?.fullName || "Searching..."}</h2>
                        <p className="text-slate-500 font-bold flex items-center gap-2 mt-1">
                            <MapPin size={16} /> {person?.lastSeenLocation || "Unknown Point of Origin"}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Verification Status</p>
                        <span className="text-amber-500 font-black text-sm">PENDING FIELD CHECK</span>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
                    <DetailItem label="Age at Disappearance" value={`${person?.age || '--'} Years`} icon={<User size={18}/>} />
                    <DetailItem label="Report Date" value={new Date(person?.createdAt).toLocaleDateString()} icon={<Calendar size={18}/>} />
                    <DetailItem label="Jurisdiction" value="Rajpur Sector 4" icon={<ShieldAlert size={18}/>} />
                    <DetailItem label="Case Priority" value={person?.age < 12 ? "CRITICAL" : "STANDARD"} icon={<Activity size={18}/>} />
                </div>

                <div className="mt-12 pt-10 border-t border-slate-100">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Official Records & Notes</h4>
                    <p className="text-slate-600 font-medium leading-relaxed bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200">
                        The individual was identified at a transit hub. Automated facial matching triggered the alert. Current condition appears stable. Awaiting biometric confirmation and safe transit to sector HQ.
                    </p>
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-4">
                <button 
                  onClick={() => handleAction("Matched")}
                  className="police-btn police-btn-primary flex-1 py-4 justify-center shadow-lg shadow-blue-500/20"
                >
                    <CheckCircle size={20} />
                    APPROVE IDENTITY
                </button>
                <button 
                  onClick={() => handleAction("Pending")}
                  className="police-btn bg-slate-100 text-slate-600 hover:bg-slate-200 px-8"
                >
                    <XCircle size={20} />
                    REJECT MATCH
                </button>
            </div>
          </div>

        </div>

      </div>
    </PoliceLayout>
  );
}

function DetailItem({ label, value, icon }) {
    return (
        <div className="flex gap-4">
            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 border border-slate-100 flex-shrink-0">
                {icon}
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
                <p className="text-slate-800 font-bold mt-0.5">{value}</p>
            </div>
        </div>
    );
}