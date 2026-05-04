import { useState, useRef, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { 
  UserPlus, 
  Camera, 
  ScanLine, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw, 
  Fingerprint, 
  CreditCard,
  ShieldCheck,
  Activity,
  User,
  Phone,
  MapPin,
  Calendar,
  Save,
  Loader2,
  Scan
} from "lucide-react";
import { createCitizenRecord } from "../../services/adminService";
import { toast } from "react-hot-toast";
import "../../styles/AdminDashboard.css";

export default function CitizenRegistry() {
  const [formData, setFormData] = useState({
    fullName: "",
    contactNumber: "",
    address: "",
    dateOfBirth: "",
    bloodGroup: "",
    gender: "Unknown",
    aadhaarNumber: ""
  });

  // Biometric States
  const [fingerprintImage, setFingerprintImage] = useState(null);
  const [fingerprintPreview, setFingerprintPreview] = useState(null);
  const [isScanningFingerprint, setIsScanningFingerprint] = useState(false);

  const [photoImage, setPhotoImage] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState(null); // Added state for camera error
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (isCameraOpen && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isCameraOpen]);

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ===============================
  // CAMERA LOGIC
  // ===============================
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setIsCameraOpen(true);
    } catch (err) {
      setCameraError(err.message);
      toast.error("Error accessing camera: " + err.message);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
    setCameraError(null);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          setPhotoImage(new File([blob], "live_photo.jpg", { type: "image/jpeg" }));
          setPhotoPreview(canvas.toDataURL("image/jpeg"));
          stopCamera();
          toast.success("Optical identity acquired.");
        }
      }, "image/jpeg", 0.95);
    }
  };

  const retakePhoto = () => {
    setPhotoImage(null);
    setPhotoPreview(null);
    startCamera();
  };

  // ===============================
  // FINGERPRINT SIMULATION LOGIC
  // ===============================
  const simulateFingerprintScan = async () => {
    setIsScanningFingerprint(true);

    try {
      if (window.PublicKeyCredential) {
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);
        const userId = new Uint8Array(16);
        window.crypto.getRandomValues(userId);

        await navigator.credentials.create({
          publicKey: {
            challenge: challenge,
            rp: { name: "Biometric Identity System" },
            user: { id: userId, name: "citizen@auth.local", displayName: "Citizen Profile" },
            pubKeyCredParams: [{ type: "public-key", alg: -7 }],
            authenticatorSelection: {
              authenticatorAttachment: "platform",
              userVerification: "required",
            },
            timeout: 60000,
          },
        });
        
        // Processing Animation
        await new Promise(r => setTimeout(r, 1500));
        
        const canvas = document.createElement("canvas");
        canvas.width = 100;
        canvas.height = 100;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0,0,100,100);
        ctx.strokeStyle = "#818cf8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(50, 50, 40, 0, Math.PI * 2);
        ctx.stroke();
        
        canvas.toBlob((blob) => {
          setFingerprintImage(new File([blob], "scanned_fingerprint.png", { type: "image/png" }));
          setFingerprintPreview(canvas.toDataURL());
          setIsScanningFingerprint(false);
          toast.success("Tactile biometric verified.");
        }, "image/png");
      } else {
        toast.error("Biometric hardware mismatch.");
        setIsScanningFingerprint(false);
      }
    } catch (err) {
      toast.error("Scan aborted.");
      setIsScanningFingerprint(false);
    }
  };

  const clearFingerprint = () => {
    setFingerprintImage(null);
    setFingerprintPreview(null);
  };

  // ===============================
  // SUBMISSIONS
  // ===============================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fingerprintImage && !photoImage) {
      toast.error("Biometric payload missing. Enroll Fingerprint or Photo.");
      return;
    }

    // Name Validation
    if (formData.fullName.length < 5) {
      toast.error("Name must be at least 5 characters long");
      return;
    }
    const nameRegex = /^(?=.*[a-zA-Z])[a-zA-Z0-9 ]+$/;
    if (!nameRegex.test(formData.fullName)) {
      toast.error("Name must contain at least one letter and no special characters");
      return;
    }

    try {
      setLoading(true);

      const submitData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        submitData.append(key, value);
      });
      
      if (fingerprintImage) submitData.append("fingerprintImage", fingerprintImage);
      if (photoImage) submitData.append("photoImage", photoImage);

      await createCitizenRecord(submitData);
      toast.success("Identity record committed to master registry.");
      
      // Reset form
      setFormData({
        fullName: "", contactNumber: "", address: "",
        dateOfBirth: "", bloodGroup: "", gender: "Unknown",
        aadhaarNumber: ""
      });
      setFingerprintImage(null);
      setFingerprintPreview(null);
      setPhotoImage(null);
      setPhotoPreview(null);
    } catch (error) {
      toast.error(error.message || "Registry commitment failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="Identity Enrollment">
      <div className="max-w-6xl mx-auto space-y-10 pb-20">
        
        {/* Enrollment Workstation Header */}
        <div className="bg-[#0f172a] rounded-[2.5rem] p-10 text-white shadow-3xl relative overflow-hidden border border-slate-700">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h2 className="text-3xl font-black mb-2 italic tracking-tighter uppercase">SECURE <span className="text-indigo-400">IDENTITY ENROLLMENT</span></h2>
              <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                <span className="flex items-center gap-2"><Activity size={14} className="text-indigo-400 animate-pulse" /> STATION ACTIVE</span>
                <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                <span className="flex items-center gap-2"><ShieldCheck size={14} /> ENCRYPTION: AES-256</span>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl backdrop-blur-xl">
               <p className="text-[10px] font-black text-slate-500 mb-1 tracking-widest uppercase text-center">Protocol Status</p>
               <p className="text-xs font-bold text-indigo-400 tracking-widest text-center animate-pulse">READY FOR ENROLLMENT</p>
            </div>
          </div>
          <ScanLine className="absolute -right-6 -bottom-6 opacity-5 text-white" size={180} />
        </div>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-10">
          
          {/* Dossier Information Card */}
          <div className="workstation-card p-10 space-y-8 animate-in slide-in-from-left duration-700">
            <div className="flex items-center gap-4 mb-2">
               <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                  <UserPlus size={24} />
               </div>
               <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">CITIZEN DOSSIER</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Master Identity Data</p>
               </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><User size={12} /> Full Legal Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  placeholder="ENTER FULL NAME..."
                  className="input-workstation font-bold text-sm tracking-wide"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><CreditCard size={12} /> Universal ID (Aadhaar)</label>
                <input
                  type="text"
                  name="aadhaarNumber"
                  value={formData.aadhaarNumber}
                  onChange={handleChange}
                  placeholder="0000-0000-0000"
                  className="input-workstation font-bold text-sm tracking-[0.2em]"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Phone size={12} /> Contact Handle *</label>
                    <input
                      type="text"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleChange}
                      required
                      placeholder="+91..."
                      className="input-workstation font-bold text-sm"
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><Calendar size={12} /> Birth Registry</label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      className="input-workstation font-bold text-sm"
                    />
                 </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2"><MapPin size={12} /> Registered Residence Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="FULL RESIDENTIAL ADDRESS..."
                  className="input-workstation min-h-[100px] font-bold text-xs resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Biological Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="input-workstation font-bold text-sm"
                  >
                    <option value="Male">MALE</option>
                    <option value="Female">FEMALE</option>
                    <option value="Other">OTHER</option>
                    <option value="Unknown">UNKNOWN</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rh-Factor Group</label>
                  <input
                    type="text"
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    placeholder="e.g. O+"
                    className="input-workstation font-bold text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Biometric Acquisition Modules */}
            {/* Touch & Optic Modls Container */}
            <div className="space-y-8 animate-in slide-in-from-right duration-700">
              {/* Tactile Sensor Module */}
              <div className="workstation-card p-8 border-l-8 border-indigo-500">
                 <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                       <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-500 ${fingerprintPreview ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white'}`}>
                          <Fingerprint size={24} />
                       </div>
                       <div>
                          <h4 className="font-black text-slate-900 tracking-tight">TACTILE SENSOR</h4>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">READY FOR ACQUISITION</p>
                       </div>
                    </div>
                    {fingerprintPreview ? (
                      <button type="button" onClick={clearFingerprint} className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:text-rose-700 transition">CLEAR SCAN</button>
                    ) : (
                      <button 
                        type="button" 
                        onClick={simulateFingerprintScan}
                        disabled={isScanningFingerprint}
                        className="btn-workstation-primary !py-2 !px-4 text-[10px]"
                      >
                        {isScanningFingerprint ? "SCANNING..." : "START SENSOR"}
                      </button>
                    )}
                 </div>

                 <div className="h-24 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center relative overflow-hidden group">
                    {isScanningFingerprint ? (
                       <div className="flex flex-col items-center">
                          <Scan size={32} className="text-indigo-400 animate-pulse" />
                          <div className="absolute inset-x-0 top-0 h-1 bg-indigo-500/50 shadow-[0_0_15px_indigo] animate-scan"></div>
                       </div>
                    ) : fingerprintPreview ? (
                       <div className="flex items-center gap-4 animate-in zoom-in-95">
                          <div className="w-16 h-16 rounded-xl bg-white border-2 border-emerald-500 p-1">
                             <img src={fingerprintPreview} alt="Scan" className="w-full h-full object-contain rounded-lg" />
                          </div>
                          <div className="flex flex-col">
                             <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1"><ShieldCheck size={12} /> IDENTITY LOCKED</span>
                             <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">SURFACE INTEGRITY: 98.4%</span>
                          </div>
                       </div>
                    ) : (
                       <div className="flex flex-col items-center opacity-30 group-hover:opacity-50 transition-opacity">
                          <ScanLine size={32} className="text-slate-400 mb-1" />
                          <span className="text-[9px] font-black uppercase tracking-widest">Place primary digit on platform</span>
                       </div>
                    )}
                 </div>
              </div>

              {/* Optical Acquisition Module */}
              <div className="workstation-card p-8 border-l-8 border-blue-500">
                 <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                       <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-500 ${photoPreview ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white'}`}>
                          <Camera size={24} />
                       </div>
                       <div>
                          <h4 className="font-black text-slate-900 tracking-tight">OPTICAL LENS</h4>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">HIGH-FIDELITY CAPTURE</p>
                       </div>
                    </div>
                    {isCameraOpen ? (
                       <div className="flex gap-2">
                          <button type="button" onClick={stopCamera} className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600">ABORT</button>
                          <button type="button" onClick={capturePhoto} className="btn-workstation-primary !py-2 !px-4 text-[10px] !bg-emerald-600">CAPTURE</button>
                       </div>
                    ) : photoPreview ? (
                       <button type="button" onClick={retakePhoto} className="text-[10px] font-black text-amber-600 uppercase tracking-widest hover:text-amber-700 transition flex items-center gap-1"><RefreshCw size={12} /> RE-SCAN</button>
                    ) : (
                       <button type="button" onClick={startCamera} className="btn-workstation-primary !py-2 !px-4 text-[10px]">OPEN LENS</button>
                    )}
                 </div>

                 <div className="aspect-video bg-slate-50 rounded-2xl border-2 border-slate-100 relative overflow-hidden flex items-center justify-center shadow-inner group">
                    {photoPreview ? (
                       <div className="relative w-full h-full animate-in fade-in duration-500">
                          <img src={photoPreview} alt="Captured" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 border-[10px] border-white/20"></div>
                       </div>
                    ) : isCameraOpen ? (
                       <>
                          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]"></video>
                          <canvas ref={canvasRef} className="hidden"></canvas>
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                             <div className="w-48 h-48 border-2 border-blue-500/50 rounded-full flex items-center justify-center">
                                <div className="w-52 h-52 border border-blue-400/30 rounded-full animate-pulse"></div>
                             </div>
                          </div>
                       </>
                    ) : cameraError ? (
                       <div className="flex flex-col items-center opacity-80 text-rose-500 p-4 text-center">
                          <AlertCircle size={48} className="mb-2" />
                          <span className="text-[10px] font-black uppercase tracking-widest mt-2 px-4 leading-relaxed">
                             CAMERA ACCESS DENIED<br/>
                             <span className="text-slate-500 text-[8px]">{cameraError}</span>
                          </span>
                       </div>
                    ) : (
                       <div className="flex flex-col items-center opacity-30 group-hover:opacity-50 transition-opacity">
                          <Camera size={48} className="text-slate-400 mb-2" />
                          <span className="text-[9px] font-black uppercase tracking-widest text-center mt-2 px-4">
                             Initialize live subject feed.<br/>
                             Ensure camera permissions are granted.
                          </span>
                       </div>
                    )}
                 </div>
              </div>
            </div>

            {/* Commit Control Area - Full Width horizontal strip */}
            <div className="lg:col-span-2 mt-2 pt-6 flex flex-col md:flex-row items-center justify-between gap-6 max-w-5xl mx-auto w-full border-t border-slate-200">
               <div className="flex-1 flex items-center gap-4 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 w-full">
                  <AlertCircle size={20} className="text-indigo-500 shrink-0" />
                  <p className="text-[10px] font-bold text-slate-600 leading-relaxed uppercase tracking-widest">
                    By committing, you certify that all biometric data and legal dossiers have been verified against official records. System will securely log this transaction.
                  </p>
               </div>
               
               <button
                  type="submit"
                  disabled={loading}
                  className="btn-workstation-primary shrink-0 !py-4 !px-8 !rounded-2xl justify-center text-xs active:scale-[0.98] transition-transform w-full md:w-auto"
               >
                  {loading ? (
                    <span className="flex items-center gap-2">
                       <Loader2 size={18} className="animate-spin" />
                       ENROLLING...
                     </span>
                  ) : (
                    <span className="flex items-center gap-2 italic font-black">
                       <Save size={18} /> COMMIT TO REGISTRY
                    </span>
                  )}
               </button>
            </div>
        </form>
      </div>
    </AdminLayout>
  );
}
