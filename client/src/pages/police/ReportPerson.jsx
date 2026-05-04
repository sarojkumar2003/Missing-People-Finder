import React, { useState } from "react";
import PoliceLayout from "../../components/police/PoliceLayout";
import { 
  User, 
  MapPin, 
  Calendar, 
  Camera, 
  Fingerprint, 
  Phone, 
  Shield, 
  Save,
  AlertCircle
} from "lucide-react";
import { reportMissingPerson } from "../../services/policeService";

export default function ReportPerson() {
  const [formData, setFormData] = useState({
    fullName: "",
    age: "",
    gender: "male",
    identifyingMarks: "",
    height: "",
    weight: "",
    complexion: "",
    lastSeenLocation: "",
    lastSeenDate: "",
    jurisdiction: "Central District",
    familyContactName: "",
    familyContactPhone: "",
    familyContactAddress: ""
  });

  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [fingerprint, setFingerprint] = useState(null);
  const [fingerprintPreview, setFingerprintPreview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [fingerprintCaptured, setFingerprintCaptured] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const startFingerprintScan = () => {
    setIsScanning(true);
    // Simulate tactical scanning
    setTimeout(() => {
      setIsScanning(false);
      setFingerprintCaptured(true);
    }, 3000);
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const reportPayload = {
        ...formData,
        fingerprint: fingerprintCaptured ? "BIO_HASH_VERIFIED_7741" : null,
        familyContact: {
          name: formData.familyContactName,
          phone: formData.familyContactPhone,
          address: formData.familyContactAddress
        }
      };

      // Pass photo File object separately so service uploads it via FormData
      await reportMissingPerson(reportPayload, photo);
      setStatus({ type: "success", message: "Official Missing Person Report filed successfully." });
      setPhoto(null);
      setPhotoPreview(null);
      setFingerprintCaptured(false);
    } catch (error) {
      setStatus({ type: "error", message: error.message || "Failed to file report." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PoliceLayout>
      <div className="p-8 max-w-5xl mx-auto">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Shield size={24} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Official Missing Person Report</h1>
          </div>
          <p className="text-slate-600 italic">Classified: Law Enforcement Tactical Entry Terminal</p>
        </header>

        {status.message && (
          <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 ${
            status.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"
          }`}>
            <AlertCircle size={20} />
            <span className="font-medium">{status.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
          {/* Left Column: Photo & Forensics */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Camera size={16} /> Forensic Image
              </h3>
              
              <div className="relative group">
                <div className={`aspect-[3/4] rounded-xl border-2 border-dashed flex flex-col items-center justify-center transition-all ${
                  photoPreview ? "border-transparent" : "border-slate-300 bg-slate-50 hover:bg-slate-100"
                }`}>
                  {photoPreview ? (
                    <img src={photoPreview} alt="Forensic Preview" className="w-full h-full object-cover rounded-xl shadow-lg" />
                  ) : (
                    <>
                      <Camera size={48} className="text-slate-300 mb-2" />
                      <p className="text-xs text-slate-500 font-medium">Click to upload photo</p>
                    </>
                  )}
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handlePhotoChange}
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                  />
                </div>
                {photoPreview && (
                  <button 
                    type="button"
                    onClick={() => {setPhoto(null); setPhotoPreview(null);}}
                    className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Fingerprint size={16} /> Physical Attributes
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Complexion</label>
                  <input 
                    name="complexion" value={formData.complexion} onChange={handleInputChange}
                    placeholder="e.g. Fair, Dusky" className="police-input-alt w-full" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Height</label>
                    <input 
                      name="height" value={formData.height} onChange={handleInputChange}
                      placeholder="e.g. 5ft 8in" className="police-input-alt w-full" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Weight</label>
                    <input 
                      name="weight" value={formData.weight} onChange={handleInputChange}
                      placeholder="e.g. 70kg" className="police-input-alt w-full" 
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Tactical Fingerprint Scan</label>
                  <div className="relative">
                    <button
                      type="button"
                      disabled={isScanning || fingerprintCaptured}
                      onClick={startFingerprintScan}
                      className={`w-full h-24 rounded-xl border-2 border-dashed flex flex-col items-center justify-center transition-all relative overflow-hidden ${
                        fingerprintCaptured ? "border-emerald-500 bg-emerald-50 text-emerald-600" :
                        isScanning ? "border-blue-500 bg-blue-50 text-blue-600" :
                        "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-400"
                      }`}
                    >
                      {isScanning && (
                         <div className="absolute inset-0 bg-blue-600/10 animate-pulse" />
                      )}
                      
                      <Fingerprint size={32} className={isScanning ? "animate-bounce" : ""} />
                      <span className="text-[10px] font-black uppercase mt-1 tracking-widest">
                        {fingerprintCaptured ? "VERIFIED BIO-SIGNATURE" :
                         isScanning ? "SCANNING BIOMETRICS..." : "INITIATE FIELD SCAN"}
                      </span>

                      {isScanning && (
                        <div className="absolute bottom-0 left-0 h-1 bg-blue-500 animate-[loading_3s_linear_infinite]" style={{width: '100%'}} />
                      )}
                    </button>
                    
                    {fingerprintCaptured && (
                      <button 
                        type="button"
                        onClick={() => setFingerprintCaptured(false)}
                        className="mt-2 text-[10px] text-slate-400 font-bold uppercase hover:text-red-500 transition-colors w-full text-center"
                      >
                        Reset Biometrics
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Middle & Right Column: Details & Forms */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <User size={18} /> Identification & Context
              </h3>
              
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Legal Full Name</label>
                  <input 
                    required name="fullName" value={formData.fullName} onChange={handleInputChange}
                    placeholder="Enter subject's full name" className="police-input-alt w-full text-lg font-medium" 
                    pattern=".*\d.*[a-zA-Z].*|.*[a-zA-Z].*" title="Name must contain at least one letter"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Age / Approx Age</label>
                  <input 
                    required type="number" name="age" value={formData.age} onChange={handleInputChange}
                    placeholder="Years" className="police-input-alt w-full" 
                    min="0" max="120"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Gender</label>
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

              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide font-mono">Identifying Marks (Tattoos, Scars, Marks)</label>
                <textarea 
                  name="identifyingMarks" value={formData.identifyingMarks} onChange={handleInputChange}
                  rows="3" placeholder="Describe distinct physical identifiers..." 
                  className="police-input-alt w-full"
                ></textarea>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide flex items-center gap-2">
                    <MapPin size={14} /> Last Seen Location
                  </label>
                  <input 
                    required name="lastSeenLocation" value={formData.lastSeenLocation} onChange={handleInputChange}
                    placeholder="Area, Landmark or Address" className="police-input-alt w-full" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide flex items-center gap-2">
                    <Calendar size={14} /> Date & Time Missing
                  </label>
                  <input 
                    required type="datetime-local" name="lastSeenDate" value={formData.lastSeenDate} onChange={handleInputChange}
                    className="police-input-alt w-full" 
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 p-8 rounded-2xl text-white shadow-xl shadow-slate-900/20">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <Phone size={18} /> Emergency / Family Contact Information
              </h3>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Primary Contact Name</label>
                  <input 
                    name="familyContactName" value={formData.familyContactName} onChange={handleInputChange}
                    placeholder="Next of Kin" className="bg-slate-800 border-slate-700 text-white rounded-xl px-4 py-3 w-full focus:ring-2 focus:ring-blue-500 outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Contact Number</label>
                  <input 
                    name="familyContactPhone" value={formData.familyContactPhone} onChange={handleInputChange}
                    placeholder="+1 234 567 890" className="bg-slate-800 border-slate-700 text-white rounded-xl px-4 py-3 w-full focus:ring-2 focus:ring-blue-500 outline-none" 
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Permanent Address</label>
                  <textarea 
                    name="familyContactAddress" value={formData.familyContactAddress} onChange={handleInputChange}
                    rows="2" placeholder="Subject's residential address" 
                    className="bg-slate-800 border-slate-700 text-white rounded-xl px-4 py-3 w-full focus:ring-2 focus:ring-blue-500 outline-none"
                  ></textarea>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <button 
                type="button"
                className="px-8 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-colors"
                onClick={() => window.history.back()}
              >
                Cancel Entry
              </button>
              <button 
                type="submit"
                disabled={isLoading}
                className="px-12 py-4 bg-blue-600 text-white font-extrabold rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/30 flex items-center gap-2 disabled:opacity-50"
              >
                {isLoading ? "Processing Tactical Entry..." : (
                  <>
                    <Save size={20} /> File Official Report
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </PoliceLayout>
  );
}
