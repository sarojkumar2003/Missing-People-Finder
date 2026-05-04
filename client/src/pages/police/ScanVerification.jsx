import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PoliceLayout from "../../components/police/PoliceLayout";
import { matchFace } from "../../services/aiService";
import { Camera, Upload, ShieldCheck, Activity, Search, AlertCircle, CheckCircle, XCircle } from "lucide-react";
import "../../styles/PoliceDashboard.css";

export default function ScanVerification() {
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
    }
    e.target.value = null;
  };

  const handleScan = async () => {
    if (!image) return alert("Upload a clear ID or high-resolution facial photo.");
    
    const formData = new FormData();
    formData.append("image", image);
    
    try {
      setLoading(true);
      const res = await matchFace(formData);
      setResult(res);
    } catch (error) {
       console.error(error);
       alert("Network or biometric analysis error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PoliceLayout title="Mobile Forensic Scanner">
      <div className="max-w-4xl mx-auto space-y-10 pb-10">
        
        {/* Scanner Interface */}
        <div className="grid md:grid-cols-2 gap-10">
          
          <div className="space-y-6">
             <div className="bg-white rounded-[2rem] border-2 border-dashed border-slate-200 p-8 text-center hover:border-blue-400 hover:bg-blue-50/20 transition-all group">
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    id="scanner-upload"
                    className="hidden"
                />
                <label htmlFor="scanner-upload" className="cursor-pointer block">
                    <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                        <Camera size={38} />
                    </div>
                    <h3 className="text-lg font-black text-slate-800">Acquire Image</h3>
                    <p className="text-xs text-slate-500 mt-2 font-medium px-4">Upload from storage or use device camera for live acquisition.</p>
                </label>
             </div>

             <div className="bg-blue-600 rounded-[2rem] p-8 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <ShieldCheck size={24} className="text-blue-200" />
                        <h4 className="font-black text-lg">Analysis Protocol</h4>
                    </div>
                    <p className="text-sm text-blue-100 font-medium leading-relaxed">
                        Ensure the face is well-lit and unobstructed. The AI model will perform a biometric sweep across the global registry.
                    </p>
                </div>
                <Activity className="absolute -right-6 -bottom-6 opacity-10" size={140} />
             </div>
          </div>

          <div className="flex flex-col gap-8">
            <div className="bg-white rounded-[2rem] border border-slate-200 p-2 shadow-sm aspect-square flex items-center justify-center relative bg-slate-50 group">
                {preview ? (
                    <img src={preview} alt="Scan Preview" className="w-full h-full object-cover rounded-[1.75rem]" />
                ) : (
                    <div className="text-center p-8">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-200 mx-auto mb-4 border border-slate-100 shadow-sm">
                             <Search size={32} />
                        </div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Awaiting Input...</p>
                    </div>
                )}
                {loading && (
                    <div className="absolute inset-2 bg-blue-900/40 backdrop-blur-sm rounded-[1.75rem] flex flex-col items-center justify-center text-white">
                        <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4"></div>
                        <span className="font-black text-xs tracking-widest animate-pulse">BIOMETRIC SWEEP...</span>
                    </div>
                )}
            </div>

            <button 
              onClick={handleScan}
              disabled={!image || loading}
              className="police-btn police-btn-primary py-5 rounded-2xl text-base justify-center shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:grayscale transition-all"
            >
                {loading ? "PROCESSING..." : "INITIATE SCAN"}
                <Activity size={20} className={loading ? "animate-spin" : ""} />
            </button>
          </div>

        </div>

        {/* Dynamic Results Display */}
        {result && (
          <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex flex-col md:flex-row gap-10 items-center">
                
                <div className={`w-32 h-32 rounded-full flex items-center justify-center border-8 ${result.match ? 'border-emerald-50 bg-emerald-100 text-emerald-600' : 'border-rose-50 bg-rose-100 text-rose-600'}`}>
                    {result.match ? <CheckCircle size={64} /> : <XCircle size={64} />}
                </div>

                <div className="flex-1 space-y-4 text-center md:text-left">
                    <h3 className="text-2xl font-black text-slate-900">
                        {result.match ? "Biometric Match Detected" : "No Correlation Found"}
                    </h3>
                    
                    {result.match ? (
                        <div className="grid sm:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                             <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Subject Identity</p>
                                <p className="text-lg font-black text-slate-800">{result.person?.name}</p>
                             </div>
                             <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Match Score</p>
                                <p className="text-lg font-black text-emerald-600">{result.confidence}% Confidence</p>
                             </div>
                             <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Case ID</p>
                                <p className="text-sm font-bold text-slate-700">{result.person?.caseId}</p>
                             </div>
                             <div className="flex items-end mt-4">
                                <button 
                                  onClick={() => navigate(`/police/case-details/${result.person?.caseId}`)}
                                  className="w-full justify-center police-btn police-btn-primary shadow-sm"
                                  disabled={result.person?.caseId === "NO_ACTIVE_CASE" || result.person?.caseId === "N/A"}
                                >
                                    OPEN CASE DOSSIER
                                </button>
                             </div>
                        </div>
                    ) : (
                        <p className="text-slate-500 font-medium">The subject does not match any existing records in the active database. Advise localized reporting if necessary.</p>
                    )}
                </div>
             </div>
          </div>
        )}

      </div>
    </PoliceLayout>
  );
}