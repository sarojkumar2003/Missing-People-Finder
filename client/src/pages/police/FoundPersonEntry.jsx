import React, { useState } from "react";
import PoliceLayout from "../../components/police/PoliceLayout";
import { 
  UserPlus, 
  MapPin, 
  Camera, 
  Fingerprint, 
  Shield, 
  Zap,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import { recordFoundPerson } from "../../services/policeService";

export default function FoundPersonEntry() {
  const [formData, setFormData] = useState({
    fullName: "",
    age: "",
    gender: "male",
    identifyingMarks: "",
    height: "",
    weight: "",
    complexion: "",
    locationFound: "",
    jurisdiction: "Central District"
  });

  const [unknownIdentity, setUnknownIdentity] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [fingerprintCaptured, setFingerprintCaptured] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
    e.target.value = null;
  };

  const startFingerprintScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setFingerprintCaptured(true);
    }, 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const foundPayload = {
        ...formData,
        fullName: unknownIdentity ? "Unknown" : (formData.fullName || "Unknown"),
        photo: photoPreview || null,
        fingerprint: fingerprintCaptured ? "BIO_HASH_FOUND_9921" : null,
      };

      await recordFoundPerson(foundPayload);
      setStatus({ 
        type: "success", 
        message: "Found Person Entry recorded. Tactical matching algorithm initiated." 
      });
    } catch (error) {
      setStatus({ type: "error", message: error.message || "Failed to record entry." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PoliceLayout>
      <div className="p-8 max-w-5xl mx-auto">
        <header className="mb-8 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <UserPlus size={24} />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Found Person Field Entry</h1>
            </div>
            <p className="text-slate-600 italic">Rapid Forensics: On-Site Identity Capture</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl flex items-center gap-2 text-emerald-700 text-sm font-bold">
            <Zap size={16} /> HIGH PRIORITY MATCHING
          </div>
        </header>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-8">
          {/* Main Visual & Evidence Section */}
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
               {/* Aesthetic Accent */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-600/5 -skew-x-12 translate-x-8 -translate-y-8" />
              
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Camera size={14} /> Immediate Visual Capture
              </h3>

              <div className="relative group mb-6">
                <div className={`aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all ${
                  photoPreview ? "border-transparent" : "border-emerald-200 bg-emerald-50/30 hover:bg-emerald-50/50"
                }`}>
                  {photoPreview ? (
                    <img src={photoPreview} alt="Field Capture" className="w-full h-full object-cover rounded-2xl shadow-xl" />
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4 text-emerald-600">
                        <Camera size={32} />
                      </div>
                      <p className="text-sm text-emerald-700 font-bold">Initiate Lens Capture</p>
                      <p className="text-[10px] text-slate-400 mt-1 uppercase font-black">Face Detection Active</p>
                    </>
                  )}
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handlePhotoChange}
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="police-label">Approximate Age</label>
                    <input 
                      type="number" name="age" value={formData.age} onChange={handleInputChange}
                      placeholder="Est. Years" className="police-input-alt w-full" 
                      min="0" max="120"
                    />
                  </div>
                  <div>
                    <label className="police-label">Gender</label>
                    <select 
                      name="gender" value={formData.gender} onChange={handleInputChange}
                      className="police-input-alt w-full"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="police-label flex items-center gap-2">
                    <MapPin size={14} /> Location of Recovery
                  </label>
                  <input 
                    required name="locationFound" value={formData.locationFound} onChange={handleInputChange}
                    placeholder="Precise coordinates or Landmark" className="police-input-alt w-full" 
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-xl shadow-slate-900/30 border border-slate-800">
               <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                <Shield size={14} /> Unit Confirmation
              </h3>
              <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-2xl border border-slate-700">
                <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center text-emerald-400">
                  <Shield size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-300">Reporting Officer</p>
                  <p className="text-sm text-white font-mono">UNIT_OFFICER_AUTHORIZED</p>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-4 leading-relaxed font-mono">
                BY SUBMITTING THIS ENTRY, I CONFIRM THAT THE ABOVE DATA REPRESENTS THE SUBJECT LOCATED AT THE SPECIFIED TIME AND LOCATION. CROSS-REGISTRY SEARCH WILL BE TRIGGERED IMMEDIATELY.
              </p>
            </div>
          </div>

          {/* Forensic Details & Submission */}
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm h-full flex flex-col">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Fingerprint size={14} /> Distinguishing Identifiers
              </h3>

              <div className="space-y-6 flex-grow">
                <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 mb-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={unknownIdentity} 
                      onChange={(e) => setUnknownIdentity(e.target.checked)}
                      className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-bold text-slate-700">Identity Unknown / Anonymous</span>
                  </label>
                </div>

                {!unknownIdentity && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="police-label">Full Name</label>
                    <input 
                      name="fullName" value={formData.fullName} onChange={handleInputChange}
                      placeholder="Enter legal name if verified"
                      className="police-input-alt w-full font-bold text-blue-600" 
                      pattern=".*\d.*[a-zA-Z].*|.*[a-zA-Z].*" title="Name must contain at least one letter"
                    />
                  </div>
                )}

                <div className="grid grid-cols-3 gap-4">
                   <div>
                    <label className="police-label">Height</label>
                    <input name="height" value={formData.height} onChange={handleInputChange} placeholder="Est." className="police-input-alt w-full text-center" />
                  </div>
                  <div>
                    <label className="police-label">Weight</label>
                    <input name="weight" value={formData.weight} onChange={handleInputChange} placeholder="Est." className="police-input-alt w-full text-center" />
                  </div>
                  <div>
                    <label className="police-label">Complexion</label>
                    <input name="complexion" value={formData.complexion} onChange={handleInputChange} placeholder="Tone" className="police-input-alt w-full text-center" />
                  </div>
                </div>

                <div>
                  <label className="police-label font-mono">Identifying Marks & Features</label>
                  <textarea 
                    name="identifyingMarks" value={formData.identifyingMarks} onChange={handleInputChange}
                    rows="4" placeholder="Describe tattoos, scars, markings, or distinct clothing items..." 
                    className="police-input-alt w-full resize-none"
                  ></textarea>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Biometric Fingerprint Scan</label>
                  <div className="relative">
                    <button
                      type="button"
                      disabled={isScanning || fingerprintCaptured}
                      onClick={startFingerprintScan}
                      className={`w-full h-24 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all relative overflow-hidden ${
                        fingerprintCaptured ? "border-emerald-500 bg-emerald-50 text-emerald-600 shadow-lg shadow-emerald-500/20" :
                        isScanning ? "border-emerald-400 bg-emerald-50 text-emerald-600" :
                        "border-emerald-100 bg-emerald-50/20 hover:bg-emerald-50/40 text-emerald-600/40"
                      }`}
                    >
                      {isScanning && (
                         <div className="absolute inset-0 bg-emerald-600/5 animate-pulse" />
                      )}
                      
                      <Fingerprint size={32} className={isScanning ? "animate-[bounce_1s_infinite]" : ""} />
                      <span className="text-[10px] font-black uppercase mt-1 tracking-widest text-inherit">
                        {fingerprintCaptured ? "VERIFIED BIO-IDENTITY" :
                         isScanning ? "EXTRACTING MINUTIAE..." : "ACTIVATE FIELD SCANNER"}
                      </span>

                      {isScanning && (
                        <div className="absolute bottom-0 left-0 h-1 bg-emerald-500 animate-[loading_3s_linear_infinite]" style={{width: '100%'}} />
                      )}
                    </button>
                    
                    {fingerprintCaptured && (
                      <button 
                        type="button"
                        onClick={() => setFingerprintCaptured(false)}
                        className="mt-2 text-[10px] text-slate-400 font-bold uppercase hover:text-red-500 transition-colors w-full text-center"
                      >
                        Recalibrate Scanner
                      </button>
                    )}
                  </div>
                </div>

                {status.message && (
                  <div className={`p-4 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top-4 duration-300 ${
                    status.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"
                  }`}>
                    {status.type === "success" ? <CheckCircle className="shrink-0" size={20} /> : <AlertTriangle className="shrink-0" size={20} />}
                    <div className="text-xs font-bold leading-relaxed">{status.message}</div>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-8 border-t border-slate-100 space-y-4">
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-5 bg-emerald-600 text-white font-black text-sm uppercase tracking-[0.15em] rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95"
                >
                  {isLoading ? "Tactical Sync in Progress..." : (
                    <>
                      <Zap size={18} fill="currentColor" /> Record & Initiate Match
                    </>
                  )}
                </button>
                <button 
                  type="button"
                  onClick={() => window.history.back()}
                  className="w-full py-4 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-600 transition-colors"
                >
                  Discard Tactical Entry
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </PoliceLayout>
  );
}
