import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyCases } from "../../services/caseService";
import { Search, MapPin, User, ChevronRight, Activity } from "lucide-react";
import PhotoLightbox from "../../components/PhotoLightbox";

const API_URL = "http://localhost:5000";

export default function MyCases() {

  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const data = await getMyCases();
        const sorted = [...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setCases(sorted);
      } catch (error) {
        console.error("Failed to fetch my cases");
      } finally {
        setLoading(false);
      }
    };

    fetchCases();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20 font-sans">

      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6 border-b border-slate-200 pb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-100 border border-purple-200 text-purple-700 text-xs font-bold uppercase tracking-widest mb-4">
              <Search size={14} />
              <span>Case Directory</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              My Reported Cases
            </h1>
            <p className="mt-2 text-slate-600 max-w-xl">
              Review the cases and photos uploaded from your citizen account.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/cases"
              className="shrink-0 px-5 py-2.5 bg-white text-slate-800 border border-slate-200 font-medium rounded-lg hover:bg-slate-100 transition shadow-sm"
            >
              View All Cases
            </Link>
            <Link
              to="/upload-details"
              className="shrink-0 px-5 py-2.5 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition shadow-sm"
            >
              Report Missing Person
            </Link>
          </div>
        </div>

        {/* Dynamic State Rendering */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Activity className="animate-spin mb-4 text-purple-600" size={32} />
            <p className="font-medium animate-pulse">Loading cases...</p>
          </div>
        ) : cases.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <Search className="mx-auto text-slate-300 mb-4" size={48} />
            <h3 className="text-xl font-bold text-slate-800">No Uploaded Cases Found</h3>
            <p className="text-slate-500 mt-2">Cases you report while logged in will appear here with the uploaded photo.</p>
          </div>
        ) : (

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

            {cases.map((item) => (
              <Link
                key={item._id}
                to={`/cases/${item._id}`}
                className="group flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-purple-200 transition-all duration-300 overflow-hidden"
              >

                {/* Photo */}
                <div 
                  className="relative aspect-square w-full bg-slate-100 overflow-hidden cursor-zoom-in"
                  onClick={(e) => {
                    if (item.photo) {
                      e.preventDefault();
                      e.stopPropagation();
                      const photoUrl = item.photo.startsWith("http") ? item.photo : `${API_URL}${item.photo}`;
                      setSelectedImage({ url: photoUrl, alt: item.fullName });
                      setLightboxOpen(true);
                    }
                  }}
                >
                  {item.photo ? (
                    <img
                      src={item.photo.startsWith("http") ? item.photo : `${API_URL}${item.photo}`}
                      alt={item.fullName}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-100">
                      <User size={64} />
                    </div>
                  )}

                  {/* Status Badge */}
                  <div className="absolute top-4 right-4 shadow-sm">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border backdrop-blur-md ${
                        item.verificationStatus === "verified"
                          ? "bg-emerald-500/90 text-white border-emerald-400"
                          : item.verificationStatus === "resolved"
                          ? "bg-slate-800/90 text-white border-slate-700"
                          : item.verificationStatus === "matched"
                          ? "bg-blue-500/90 text-white border-blue-400"
                          : "bg-amber-500/90 text-white border-amber-400"
                      }`}
                    >
                      {item.verificationStatus || "Pending"}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-purple-700 transition-colors mb-4 line-clamp-1">
                    {item.displayName || item.fullName || `Unknown ${item.gender || ''} (${item.age || '??'} yrs)`}
                  </h3>

                  <div className="space-y-2 mt-auto">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <User size={16} className="text-slate-400 shrink-0" />
                      <span>Age: {item.age || "Unknown"}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin size={16} className="text-slate-400 shrink-0" />
                      <span className="truncate" title={item.lastSeenLocation}>
                        {item.lastSeenLocation || "Location unknown"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between group-hover:bg-purple-50 transition-colors">
                  <span className="text-xs font-semibold text-slate-500 group-hover:text-purple-600 uppercase tracking-wider">
                    View Details
                  </span>
                  <ChevronRight size={16} className="text-slate-400 group-hover:text-purple-600 transition-transform group-hover:translate-x-1" />
                </div>

              </Link>
            ))}

          </div>

        )}

      </div>

      {lightboxOpen && selectedImage && (
        <PhotoLightbox
          imageUrl={selectedImage.url}
          altText={selectedImage.alt}
          onClose={() => setLightboxOpen(false)}
        />
      )}

    </div>
  );
}
