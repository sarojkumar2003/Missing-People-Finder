import { useState } from "react";
import { UploadCloud, CheckCircle, ShieldAlert, FileText, User, Calendar, MapPin, Loader2, ArrowRight } from "lucide-react";
import { createCase } from "../../services/userService";

export default function UploadDetails() {
  const [formData, setFormData] = useState({
    fullName: "",
    age: "",
    gender: "male",
    lastSeenLocation: "",
    lastSeenDate: "",
    description: "",
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (!formData.fullName || !formData.age || !formData.lastSeenLocation || !formData.lastSeenDate) {
        throw new Error("Please fill out all required fields.");
      }
      
      const submitData = new FormData();
      Object.keys(formData).forEach((key) => {
        submitData.append(key, formData[key]);
      });
      
      if (image) submitData.append("photo", image);

      await createCase(submitData);
      
      // Show animation
      setIsSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "Failed to submit report. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ fullName: "", age: "", gender: "male", lastSeenLocation: "", lastSeenDate: "", description: "" });
    setImage(null);
    setPreview(null);
    setIsSuccess(false);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 pt-24">
        <div className="bg-white rounded-[2rem] p-12 max-w-lg w-full text-center border border-slate-100 shadow-2xl shadow-blue-900/5 animate-in fade-in slide-in-from-bottom-8 duration-700">
           <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-8 animate-[bounce_1s_ease-in-out_1]">
              <CheckCircle size={48} className="text-emerald-500 animate-[pulse_2s_ease-in-out_infinite]" />
           </div>
           
           <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Report Secured</h2>
           <p className="text-slate-500 font-medium leading-relaxed mb-8">
             The details have been securely logged and instantly distributed to active registry nodes and jurisdictional law enforcement terminals.
           </p>
           
           <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50 mb-8 flex items-start gap-4 text-left">
              <ShieldAlert size={20} className="text-blue-500 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700 font-semibold">Your alert is now live. Local authorities have been paged. If immediate physical danger is present, contact emergency services.</p>
           </div>
           
           <button 
             onClick={resetForm}
             className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-black transition-all hover:scale-[1.02] active:scale-[0.98]"
           >
             Log Another Case
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-16 px-6 relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-blue-100/40 via-purple-100/40 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100/50 text-blue-700 font-bold text-xs uppercase tracking-widest mb-4 border border-blue-200/50">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            Active Registry Entry
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 tracking-tighter">
            Report a <span className="text-blue-600">Missing Person</span>
          </h1>
          <p className="text-slate-500 font-medium">
            Submit critical details to our system. Information is immediately categorized and pushed to field officers for rapid response.
          </p>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-700 rounded-2xl border border-red-200 flex items-center gap-3 font-bold animate-in fade-in slide-in-from-top-4">
            <ShieldAlert size={20} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-slate-200/50 border border-slate-100 space-y-12">
          
          {/* Section 1: Identity */}
          <section className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-blue-600">
                   <User size={20} />
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Identity Information</h2>
             </div>
             
             <div className="grid md:grid-cols-2 gap-6">
               <div className="space-y-2 md:col-span-2">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Full Name <span className="text-red-500">*</span></label>
                 <input
                   type="text"
                   name="fullName"
                   value={formData.fullName}
                   onChange={handleInputChange}
                   placeholder="Legal name of the missing person"
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 hover:bg-slate-100 transition-colors"
                   required
                 />
               </div>
               <div className="space-y-2">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Age <span className="text-red-500">*</span></label>
                 <input
                   type="number"
                   name="age"
                   value={formData.age}
                   onChange={handleInputChange}
                   placeholder="Current age"
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 hover:bg-slate-100 transition-colors"
                   required
                 />
               </div>
               <div className="space-y-2">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Gender <span className="text-red-500">*</span></label>
                 <select
                   name="gender"
                   value={formData.gender}
                   onChange={handleInputChange}
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 hover:bg-slate-100 transition-colors appearance-none"
                   required
                 >
                   <option value="male">Male</option>
                   <option value="female">Female</option>
                   <option value="other">Other</option>
                 </select>
               </div>
             </div>
          </section>

          {/* Section 2: Last Seen Context */}
          <section className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-emerald-600">
                   <MapPin size={20} />
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Incident Context</h2>
             </div>
             
             <div className="grid md:grid-cols-2 gap-6">
               <div className="space-y-2">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Location Last Seen <span className="text-red-500">*</span></label>
                 <input
                   type="text"
                   name="lastSeenLocation"
                   value={formData.lastSeenLocation}
                   onChange={handleInputChange}
                   placeholder="City, Neighborhood, or Landmark"
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 hover:bg-slate-100 transition-colors"
                   required
                 />
               </div>
               <div className="space-y-2">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Date Last Seen <span className="text-red-500">*</span></label>
                 <input
                   type="date"
                   name="lastSeenDate"
                   value={formData.lastSeenDate}
                   onChange={handleInputChange}
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 hover:bg-slate-100 transition-colors"
                   required
                 />
               </div>
               <div className="space-y-2 md:col-span-2">
                 <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Physical Description & Details</label>
                 <textarea
                   name="description"
                   rows="4"
                   value={formData.description}
                   onChange={handleInputChange}
                   placeholder="Clothing worn, identifying marks, vehicle details, or circumstances..."
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 hover:bg-slate-100 transition-colors resize-none"
                 />
               </div>
             </div>
          </section>

          {/* Section 3: Evidence Upload */}
          <section className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-purple-600">
                   <FileText size={20} />
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Visual Evidence</h2>
             </div>
             
             <div>
                <label className="relative flex flex-col items-center justify-center min-h-[300px] border-2 border-dashed border-slate-300 rounded-2xl p-10 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/50 transition-all group overflow-hidden">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  {preview ? (
                     <div className="absolute inset-0 z-10 bg-slate-900">
                        <img src={preview} alt="Evidence" className="w-full h-full object-cover opacity-80" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                           <span className="bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-lg font-bold text-sm tracking-wide">Replace Image</span>
                        </div>
                     </div>
                  ) : (
                    <div className="relative z-10 flex flex-col items-center">
                       <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-lg shadow-blue-500/20">
                          <UploadCloud size={28} />
                       </div>
                       <p className="text-slate-900 font-bold text-lg mb-1">Click to browse or drag image here</p>
                       <p className="text-sm font-semibold text-slate-400">Clear, recent photograph (JPG, PNG)</p>
                    </div>
                  )}
                </label>
             </div>
          </section>

          {/* Actions */}
          <div className="pt-6 border-t border-slate-100">
             <button
               type="submit"
               disabled={isLoading}
               className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-600/20 hover:bg-blue-700 hover:shadow-blue-600/40 transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-70 disabled:pointer-events-none"
             >
               {isLoading ? (
                 <>
                   <Loader2 size={24} className="animate-spin" />
                   Uploading to Secure Registry...
                 </>
               ) : (
                 <>
                   Submit Case Data <ArrowRight size={20} />
                 </>
               )}
             </button>
             <p className="text-center text-xs font-semibold text-slate-400 mt-4">
                By submitting this form, you verify these details are accurate to the best of your knowledge.
             </p>
          </div>

        </form>
      </div>
    </div>
  );
}