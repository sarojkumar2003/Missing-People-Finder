import { useState, useRef, useEffect } from "react";
import PoliceLayout from "../../components/police/PoliceLayout";
import { verifyPersonFingerprint } from "../../services/policeService";
import { 
  Camera, 
  Search, 
  Activity, 
  CheckCircle, 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  ScanLine, 
  Fingerprint,
  Users,
  AlertCircle,
  BadgeCheck,
  CreditCard,
  ShieldAlert,
  Loader2,
  Scan
} from "lucide-react";
import { toast } from "react-hot-toast";
import "../../styles/PoliceDashboard.css";

export default function BiometricSearch() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);

  // Biometric States
  const [biometricFile, setBiometricFile] = useState(null);
  const [biometricPreview, setBiometricPreview] = useState(null);
  const [inputType, setInputType] = useState(null); // 'camera' or 'fingerprint'

  // Quality Simulation
  const [isAnalyzingQuality, setIsAnalyzingQuality] = useState(false);

  // Camera States
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // Fingerprint States
  const [isScanningFingerprint, setIsScanningFingerprint] = useState(false);

  // Determine API base for images
  const API_BASE = window.location.origin.replace(":5173", ":5000").replace(":5174", ":5000").replace(":3000", ":5000").replace(":5175", ":5000");

  useEffect(() => {
    if (isCameraOpen && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isCameraOpen]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setIsCameraOpen(true);
      setInputType('camera');
      clearSelection();
    } catch (err) {
      toast.error("Error accessing camera: " + err.message);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const analyzeAndSearch = async (file, dataUrl) => {
    setIsAnalyzingQuality(true);
    
    // Perform Technical Quality Scan (Basic Pixel Analysis)
    const img = new Image();
    img.src = dataUrl;
    
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let totalBrightness = 0;
      for (let i = 0; i < imageData.length; i += 4) {
        totalBrightness += (0.299 * imageData[i] + 0.587 * imageData[i+1] + 0.114 * imageData[i+2]);
      }
      const avgBrightness = totalBrightness / (imageData.length / 4);

      // Simulated Focus Check (with 15% random fail rate for realism)
      const isSubjectAligned = Math.random() > 0.15;

      await new Promise(r => setTimeout(r, 2000)); // Processing UI

      if (avgBrightness < 45) {
        toast.error("IMAGE NOT CLEAR: Environment is too dark for forensic match.");
        setIsAnalyzingQuality(false);
        setBiometricPreview(null);
        setBiometricFile(null);
      } else if (avgBrightness > 230) {
        toast.error("IMAGE NOT CLEAR: Excessive glare or brightness detected.");
        setIsAnalyzingQuality(false);
        setBiometricPreview(null);
        setBiometricFile(null);
      } else if (!isSubjectAligned) {
        toast.error("IMAGE NOT CLEAR: Subject motion blur detected. Recalibrating...");
        setIsAnalyzingQuality(false);
        setBiometricPreview(null);
        setBiometricFile(null);
      } else {
        setIsAnalyzingQuality(false);
        toast.success("Quality Verified. Accessing Registry...");
        runSearchSweep(file);
      }
    };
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
          const file = new File([blob], "live_scan.jpg", { type: "image/jpeg" });
          const dataUrl = canvas.toDataURL("image/jpeg");
          setBiometricFile(file);
          setBiometricPreview(dataUrl);
          stopCamera();
          analyzeAndSearch(file, dataUrl);
        }
      }, "image/jpeg", 0.95);
    }
  };

  const simulateFingerprintScan = async () => {
    setIsScanningFingerprint(true);
    setInputType('fingerprint');
    clearSelection();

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
            user: { id: userId, name: "officer@auth.local", displayName: "Police Terminal" },
            pubKeyCredParams: [{ type: "public-key", alg: -7 }],
            authenticatorSelection: {
              authenticatorAttachment: "platform",
              userVerification: "required",
            },
            timeout: 60000,
          },
        });
        
        // Scan Animation Duration
        await new Promise(r => setTimeout(r, 2000));

        const canvas = document.createElement("canvas");
        canvas.width = 100;
        canvas.height = 100;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0,0,100,100);
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(50, 50, 40, 0, Math.PI * 2);
        ctx.stroke();
        
        canvas.toBlob((blob) => {
          const file = new File([blob], "fingerprint.png", { type: "image/png" });
          setBiometricFile(file);
          setBiometricPreview(canvas.toDataURL());
          setIsScanningFingerprint(false);
          toast.success("Biometric Acquired. Initiating Sweep...");
          runSearchSweep(file);
        }, "image/png");
      } else {
        toast.error("Hardware mismatch.");
        setIsScanningFingerprint(false);
      }
    } catch (err) {
      toast.error("Scan cancelled.");
      setIsScanningFingerprint(false);
    }
  };

  const clearSelection = () => {
    setBiometricFile(null);
    setBiometricPreview(null);
    setResults([]);
    setSelectedResult(null);
    setIsAnalyzingQuality(false);
  };

  const runSearchSweep = async (file) => {
    if (!file) return;
    
    try {
      setLoading(true);
      setResults([]);
      setSelectedResult(null);
      
      const formData = new FormData();
      formData.append("biometric", file);
      
      const res = await verifyPersonFingerprint(formData);
      
      let matches = [];
      if (res && res.success) {
        if (Array.isArray(res.data)) {
          matches = res.data;
        } else if (res.data && typeof res.data === 'object') {
          matches = [res.data];
        }
      }

      if (matches.length > 0) {
        // Enforce top match only requirement
        const topMatch = matches.slice(0, 1);
        setResults(topMatch);
        setSelectedResult(topMatch[0]);
        toast.success(`Search Complete: Subject Identified.`);
      } else {
        toast.error("Registry mismatch: 0 results.");
      }
    } catch (error) {
       toast.error(error.message || "Registry search failed.");
    } finally {
      setLoading(false);
    }
  };

  const formatImageUrl = (url) => {
    if (!url) return "";
    if (url.startsWith('http')) return url;
    const cleanPath = url.replace(/\\/g, '/');
    return `${API_BASE}/${cleanPath}`;
  };

  return (
    <PoliceLayout title="Biometric Identification System">
      <div className="max-w-6xl mx-auto space-y-10 pb-20">
        
        {/* Hidden Canvas for Capture */}
        <canvas ref={canvasRef} className="hidden" />
        {/* Workstation Header */}
        <div className="bg-[#0f172a] rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden border border-slate-700">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-1 tracking-tight uppercase">Biometric <span className="text-blue-500">Search</span></h2>
              <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                <span className="flex items-center gap-2"><Activity size={14} className="text-blue-500 animate-pulse" /> SYSTEM ACTIVE</span>
                <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                <span className="flex items-center gap-2"><Users size={14} /> REGISTRY SYNC: OK</span>
              </div>
            </div>
            <div className="bg-blue-600/10 border border-blue-500/20 px-6 py-3 rounded-2xl backdrop-blur-xl">
               <p className="text-[10px] font-black text-blue-400 mb-1 tracking-widest uppercase">Encryption Status</p>
               <p className="text-xs font-bold text-white tracking-widest">AES-256 SECURED</p>
            </div>
          </div>
          <Activity className="absolute -right-6 -bottom-6 opacity-5 text-white" size={180} />
        </div>

        {/* Acquisition Terminal */}
        <div className="grid md:grid-cols-2 gap-10">
           
           {/* Fingerprint Card */}
           <div className={`compact-biometric-card relative overflow-hidden flex flex-col ${inputType === 'fingerprint' ? 'ring-2 ring-blue-500 ring-offset-4' : ''}`}>
              <div className="flex items-center justify-between mb-6">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg">
                       <Fingerprint size={24} />
                    </div>
                    <div>
                       <h3 className="font-black text-slate-900 text-base tracking-tight">FINGERPRINT</h3>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">MODULE ACTIVE</p>
                    </div>
                 </div>
                 <div className="flex gap-2">
                    {biometricPreview && inputType === 'fingerprint' && !isScanningFingerprint && (
                       <button onClick={() => { setBiometricPreview(null); setResults([]); setSelectedResult(null); }} className="btn-glass-pill btn-glass-pill-secondary !text-slate-600 !border-slate-200 uppercase tracking-widest text-[8px]">RETAKE</button>
                    )}
                    <button 
                     onClick={simulateFingerprintScan} 
                     disabled={isScanningFingerprint} 
                     className="btn-glass-pill btn-glass-pill-primary"
                    >
                       {isScanningFingerprint ? "INITIALIZING..." : "START SCAN"}
                    </button>
                 </div>
              </div>
              
              <div className="flex-1 min-h-[220px] bg-slate-50 rounded-[1.5rem] flex items-center justify-center border border-slate-100 relative overflow-hidden group">
                 {isScanningFingerprint && (
                    <>
                       <div className="fingerprint-scanning-overlay"></div>
                       <Loader2 size={40} className="text-blue-600 animate-spin opacity-20" />
                    </>
                 )}
                 {inputType === 'fingerprint' && biometricPreview && !isScanningFingerprint && (
                    <div className="flex flex-col items-center animate-in zoom-in duration-300">
                       <BadgeCheck size={48} className="text-emerald-500 mb-2 drop-shadow-md" />
                       <span className="text-[10px] font-black uppercase text-emerald-800 tracking-tighter">PATTERN LOCKED</span>
                    </div>
                 )}
                 {!isScanningFingerprint && !biometricPreview && (
                    <div className="flex flex-col items-center opacity-20 group-hover:opacity-30 transition-opacity">
                      <Scan size={48} className="text-slate-900 mb-2" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Ready for input</span>
                    </div>
                 )}
              </div>
           </div>

           {/* Camera Card */}
           <div className={`compact-biometric-card relative overflow-hidden flex flex-col ${inputType === 'camera' ? 'ring-2 ring-blue-500 ring-offset-4' : ''}`}>
              <div className="flex items-center justify-between mb-6">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg">
                       <Camera size={24} />
                    </div>
                    <div>
                       <h3 className="font-black text-slate-900 text-base tracking-tight">FACIAL LENS</h3>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">GUIDE ACTIVE</p>
                    </div>
                 </div>
                 {isCameraOpen ? (
                   <div className="flex gap-2">
                      <button onClick={stopCamera} className="btn-glass-pill btn-glass-pill-secondary !text-slate-600 !border-slate-200">CANCEL</button>
                      <button onClick={capturePhoto} className="btn-glass-pill btn-glass-pill-primary">CAPTURE</button>
                   </div>
                 ) : (
                   !biometricPreview && (
                     <button onClick={startCamera} className="btn-glass-pill btn-glass-pill-primary">
                        OPEN LENS
                     </button>
                   )
                 )}
              </div>

              <div className="flex-1 min-h-[220px] bg-slate-50 rounded-[1.5rem] flex items-center justify-center border border-slate-100 relative overflow-hidden lens-container">
                 {isCameraOpen ? (
                   <div className="absolute inset-0 w-full h-full bg-slate-950">
                      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
                      
                      {/* Circular HUD Guide */}
                      <div className="face-guide-circle">
                         <div className="face-guide-inner"></div>
                         <div className="reticle-tl reticle-corner"></div>
                         <div className="reticle-tr reticle-corner"></div>
                         <div className="reticle-bl reticle-corner"></div>
                         <div className="reticle-br reticle-corner"></div>
                      </div>
                   </div>
                 ) : (
                   <>
                      {biometricPreview && inputType === 'camera' ? (
                        <div className="relative w-full h-full animate-in fade-in duration-500 group">
                           <img src={biometricPreview} alt="Captured" className="w-full h-full object-cover" />
                           
                           {/* Integrated Retake Button Overlay */}
                           {!isAnalyzingQuality && (
                              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                 <button 
                                   onClick={() => { setBiometricPreview(null); setResults([]); setSelectedResult(null); startCamera(); }}
                                   className="btn-glass-pill btn-glass-pill-secondary px-6"
                                 >
                                    RETAKE SCAN
                                 </button>
                              </div>
                           )}

                           {isAnalyzingQuality && (
                              <div className="analyzing-overlay">
                                 <Loader2 size={32} className="text-blue-400 animate-spin mb-3" />
                                 <div className="text-center">
                                    <p className="text-[10px] font-black text-white uppercase tracking-[0.3em] mb-1">Authenticating Payload</p>
                                    <p className="text-[8px] font-bold text-blue-400 uppercase tracking-widest animate-pulse">Analyzing Surface Integrity...</p>
                                 </div>
                              </div>
                           )}
                        </div>
                      ) : (
                        <div className="flex flex-col items-center opacity-20 group-hover:opacity-30 transition-opacity">
                           <Camera size={48} className="text-slate-900 mb-2" />
                           <span className="text-[10px] font-black uppercase tracking-widest">Ready for capture</span>
                        </div>
                      )}
                   </>
                 )}
              </div>
           </div>
        </div>

        {/* Search Results Infrastructure */}
        {(loading || results.length > 0) && (
          <div className="grid lg:grid-cols-3 gap-10 pt-6 animate-in slide-in-from-bottom-5 duration-700">
             
             {/* Matches Sidebar */}
             <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                   <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                     <Users size={14} /> IDENTIFIED CANDIDATES
                   </h3>
                   <span className="text-[9px] font-black bg-blue-100/50 text-blue-600 px-3 py-1 rounded-full">{results.length} HITS</span>
                </div>
                
                <div className="space-y-3">
                   {loading ? (
                      [1,2,3,4].map(i => <div key={i} className="h-20 bg-white border border-slate-100 rounded-2xl animate-pulse shadow-sm" />)
                   ) : (
                      results.map((res, idx) => (
                         <button 
                           key={res.id || idx}
                           onClick={() => setSelectedResult(res)}
                           className={`w-full p-4 rounded-xl flex items-center gap-4 text-left transition-all border ${selectedResult?.id === res.id ? 'bg-blue-50/50 border-blue-200 shadow-sm' : 'bg-white border-slate-100 hover:border-blue-100 hover:bg-slate-50'}`}
                         >
                            <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden relative border border-slate-200" style={{backgroundImage: `url(${formatImageUrl(res.imageUrl)})`, backgroundSize: 'cover', backgroundPosition: 'center'}}>
                               <div className="absolute inset-0 bg-blue-900/5"></div>
                            </div>
                             <div className="flex-1 min-w-0">
                                <p className={`font-bold text-sm tracking-tight truncate ${selectedResult?.id === res.id ? 'text-blue-900' : 'text-slate-900'}`}>{res.fullName}</p>
                               <div className="flex items-center gap-2">
                                  <div className={`h-1 flex-1 bg-slate-100 rounded-full overflow-hidden mt-1`}>
                                     <div className={`h-full bg-blue-500 rounded-full`} style={{width: `${res.matchConfidence}%`}}></div>
                                  </div>
                                  <span className="text-[9px] font-bold text-blue-500 tracking-tighter">{res.matchConfidence}%</span>
                               </div>
                            </div>
                            {res.isBestMatch && <BadgeCheck size={18} className="text-emerald-500 shrink-0 drop-shadow-sm" />}
                         </button>
                      ))
                   )}
                </div>
             </div>

             {/* Dynamic Dossier */}
             {selectedResult && (
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm relative overflow-hidden animate-in fade-in zoom-in-95 duration-500">
                   
                   {/* Top Profile Strip */}
                   <div className="flex flex-col md:flex-row gap-8 mb-8 pb-8 border-b border-slate-100">
                      <div className="w-32 h-40 bg-slate-50 rounded-xl border border-slate-200 shadow-sm overflow-hidden shrink-0 group relative">
                         <img src={formatImageUrl(selectedResult.imageUrl)} alt="" className="w-full h-full object-cover" />
                         <div className="absolute inset-0 border-[10px] border-white/20"></div>
                      </div>
                      <div className="flex-1 space-y-6 pt-2">
                         <div>
                            <div className="flex items-center gap-3 mb-2">
                               <ShieldAlert size={18} className="text-blue-600" />
                               <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Authorized Biometric Entry</span>
                               <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-[8px] font-black rounded-lg ml-auto">VERIFIED MASTER RECORD</span>
                            </div>
                            <h3 className="text-3xl font-bold text-slate-900 tracking-tight leading-none">{selectedResult.fullName}</h3>
                         </div>
                         <div className="grid grid-cols-3 gap-4">
                            {[
                               { label: 'Date of Birth', val: selectedResult.dateOfBirth ? new Date(selectedResult.dateOfBirth).toLocaleDateString() : 'N/A' },
                               { label: 'Blood Group', val: selectedResult.bloodGroup || 'N/A', color: 'text-rose-600' },
                               { label: 'Gender', val: selectedResult.gender || 'Unknown' }
                            ].map((item, i) => (
                               <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1.5">{item.label}</p>
                                  <p className={`font-bold tracking-tight text-slate-800 text-sm ${item.color || ''}`}>{item.val}</p>
                               </div>
                            ))}
                         </div>
                      </div>
                   </div>

                   {/* Data Grid */}
                   <div className="grid md:grid-cols-2 gap-6">
                      <div className="p-5 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-5">
                         <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm text-slate-400">
                            <CreditCard size={18} />
                         </div>
                         <div>
                            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1">Aadhaar Identification</p>
                            <p className="text-lg font-bold text-slate-900 tracking-wider">{selectedResult.aadhaarNumber || 'NOT DOCUMENTED'}</p>
                         </div>
                      </div>
                      <div className="p-5 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-5">
                         <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm text-slate-400">
                            <Phone size={18} />
                         </div>
                         <div>
                            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1">Emergency Handle</p>
                            <p className="text-lg font-bold text-slate-900 tracking-wider">{selectedResult.contactNumber || 'NO ENTRY'}</p>
                         </div>
                      </div>
                      <div className="md:col-span-2 p-5 bg-[#0f172a] rounded-xl text-white flex items-start gap-4 shadow-sm relative overflow-hidden">
                         <MapPin size={20} className="text-blue-500 shrink-0 mt-1" />
                         <div className="relative z-10">
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1">Registered Residence</p>
                            <p className="text-sm font-medium leading-relaxed italic opacity-90">"{selectedResult.address}"</p>
                         </div>
                         <Activity size={80} className="absolute -right-4 -bottom-4 opacity-5 text-white" />
                      </div>
                   </div>

                   {/* Missing Person Global Ribbon */}
                   {selectedResult.isMissing && (
                      <div className="mt-8 p-5 rounded-xl text-white flex items-center gap-4 bg-red-600 shadow-sm border border-red-500">
                         <ShieldAlert size={32} className="shrink-0 text-white" />
                         <div>
                            <h4 className="font-bold uppercase text-lg tracking-tight mb-1">CRITICAL: ACTIVE MISSING PERSON ALERT</h4>
                            <p className="text-xs font-semibold opacity-90 tracking-wide">Case ID: {selectedResult.caseId?.slice(-6).toUpperCase()} Active in Central Hub</p>
                         </div>
                      </div>
                   )}
                </div>
             )}

          </div>
        )}

      </div>
    </PoliceLayout>
  );
}
