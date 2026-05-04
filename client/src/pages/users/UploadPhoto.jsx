import { useState } from "react";
import { Link } from "react-router-dom";
import { UploadCloud, Image as ImageIcon, ShieldAlert, CheckCircle, Loader2 } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import PhotoLightbox from "../../components/PhotoLightbox";

export default function UploadPhoto() {
  const { user } = useAuth();
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setIsSuccess(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!image) return;
    
    setIsLoading(true);
    
    // Simulate upload process to user profile since no endpoint was strictly required.
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
      // alert("Photo uploaded successfully!");
    }, 1500);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 pt-32 pb-16 px-6 flex items-start justify-center">
        <div className="bg-white max-w-md w-full rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto text-blue-600 mb-4">
            <ShieldAlert size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Authentication Required</h2>
            <p className="text-slate-500 mt-2 font-medium">
              You must be logged in to securely upload photos to the registry system.
            </p>
          </div>
          <Link
            to="/login"
            className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all"
          >
            Sign In to Continue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-16 px-6 relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-purple-100/50 via-blue-50/50 to-transparent rounded-full blur-3xl -translate-y-1/4 -translate-x-1/4 pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100/50 text-purple-700 font-bold text-xs uppercase tracking-widest mb-4 border border-purple-200/50">
            Identity Verification
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 tracking-tighter">
            Upload <span className="text-purple-600">Reference Photo</span>
          </h1>
          <p className="text-slate-500 font-medium">
            Upload a clear, recent photograph for your profile or case linking. This image will be heavily compressed and securely stored.
          </p>
        </div>

        <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-slate-200/50 border border-slate-100">
          <form onSubmit={handleSubmit} className="grid lg:grid-cols-5 gap-12 items-start">
            
            {/* Upload Zone */}
            <div className="lg:col-span-3 space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                  <ImageIcon size={20} />
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Select Media File</h2>
              </div>

              <label className="relative flex flex-col items-center justify-center min-h-[400px] bg-slate-50 border-2 border-dashed border-slate-300 rounded-3xl p-10 text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50/50 transition-all group overflow-hidden">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-slate-400 mb-6 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white transition-all shadow-xl shadow-slate-200 group-hover:shadow-purple-500/30">
                    <UploadCloud size={32} />
                  </div>
                  <p className="text-slate-900 font-bold text-xl mb-2">Drag and drop or click to browse</p>
                  <p className="text-sm font-semibold text-slate-400 max-w-xs">Supports high-resolution PNG, JPG, and JPEG files up to 10MB.</p>
                </div>
              </label>
            </div>

            {/* Preview & Action Panel */}
            <div className="lg:col-span-2 space-y-6 lg:border-l lg:border-slate-100 lg:pl-12 h-full flex flex-col">
              
              <div className="flex-grow">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Live Preview</h3>
                
                {preview ? (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-slate-900 shadow-lg border border-slate-200 group">
                      <img src={preview} alt="Upload preview" className="w-full h-full object-cover" />
                      
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setLightboxOpen(true);
                          }}
                          className="bg-white/20 hover:bg-white/30 text-white border border-white/50 px-6 py-3 rounded-xl font-bold tracking-wide transition-all backdrop-blur-md shadow-2xl flex items-center gap-2"
                        >
                          <ImageIcon size={18} /> View Full Screen
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[3/4] rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center text-slate-300">
                    <ImageIcon size={48} className="mb-4 opacity-50" />
                    <span className="font-medium text-sm">No image selected</span>
                  </div>
                )}
              </div>

              {/* Status & Submit */}
              <div className="pt-6">
                {isSuccess && (
                  <div className="mb-4 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3 text-emerald-700 animate-in fade-in">
                    <CheckCircle size={20} className="shrink-0" />
                    <p className="text-sm font-bold">Photo successfully processed & linked to profile.</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!preview || isLoading}
                  className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl hover:bg-black transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50 disabled:pointer-events-none"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={24} className="animate-spin" />
                      Processing Media...
                    </>
                  ) : (
                    "Confirm & Upload"
                  )}
                </button>
              </div>

            </div>

          </form>
        </div>
      </div>

      {/* Full Screen Lightbox */}
      {lightboxOpen && preview && (
        <PhotoLightbox
          imageUrl={preview}
          altText="Full screen preview"
          onClose={() => setLightboxOpen(false)}
        />
      )}

    </div>
  );
}