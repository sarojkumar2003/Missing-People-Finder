import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCaseById } from "../../services/caseService";
import { ArrowLeft, User, MapPin, Calendar, Phone, FileText, Shield } from "lucide-react";

const API_URL = "http://localhost:5000";

const statusColor = (status) => {
  switch (status) {
    case "verified":   return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "matched":    return "bg-blue-100 text-blue-700 border-blue-200";
    case "resolved":   return "bg-slate-200 text-slate-700 border-slate-300";
    case "rejected":   return "bg-red-100 text-red-700 border-red-200";
    default:           return "bg-amber-100 text-amber-700 border-amber-200";
  }
};

export default function CaseDetail() {
  const { id } = useParams();
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCase = async () => {
      try {
        const data = await getCaseById(id);
        setCaseData(data);
      } catch (err) {
        setError("Could not load case details.");
      } finally {
        setLoading(false);
      }
    };
    fetchCase();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center pt-16">
        <p className="text-slate-500 animate-pulse text-lg font-medium">Loading case details...</p>
      </div>
    );
  }

  if (error || !caseData) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center pt-16 gap-4">
        <p className="text-red-500 font-medium">{error || "Case not found."}</p>
        <Link to="/my-cases" className="text-purple-600 underline text-sm">← Back to Cases</Link>
      </div>
    );
  }

  const photoUrl = caseData.photo
    ? caseData.photo.startsWith("http")
      ? caseData.photo
      : `${API_URL}${caseData.photo}`
    : null;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 font-sans">
      <div className="max-w-4xl mx-auto px-6">

        {/* Back */}
        <Link
          to="/my-cases"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-purple-600 transition mb-8"
        >
          <ArrowLeft size={16} />
          Back to Cases
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">

          {/* Photo Banner */}
          <div className="relative w-full h-72 bg-slate-100">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={caseData.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <User size={96} />
              </div>
            )}

            {/* Status Badge */}
            <div className="absolute top-5 right-5">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${statusColor(caseData.verificationStatus)}`}>
                <Shield size={12} />
                {caseData.verificationStatus || "Pending"}
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="p-8">

            <h1 className="text-3xl font-extrabold text-slate-900 mb-2">
              {caseData.displayName || caseData.fullName || `Unknown ${caseData.gender || 'Person'} (${caseData.age || '??'} yrs)`}
            </h1>

            <div className="flex flex-wrap gap-3 mb-8">
              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold capitalize">
                {caseData.gender}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold capitalize">
                {caseData.caseType === "found" ? "Found Person" : "Missing Person"}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-6 mb-8">

              {/* Age */}
              <InfoRow icon={<User size={18} />} label="Age" value={`${caseData.age} years old`} />

              {/* Last Seen */}
              {caseData.lastSeenLocation && (
                <InfoRow icon={<MapPin size={18} />} label="Last Seen Location" value={caseData.lastSeenLocation} />
              )}

              {/* Location Found */}
              {caseData.locationFound && (
                <InfoRow icon={<MapPin size={18} />} label="Location Found" value={caseData.locationFound} />
              )}

              {/* Date */}
              {caseData.lastSeenDate && (
                <InfoRow
                  icon={<Calendar size={18} />}
                  label="Last Seen Date"
                  value={new Date(caseData.lastSeenDate).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
                />
              )}

              {/* Height */}
              {caseData.height && <InfoRow icon={<FileText size={18} />} label="Height" value={caseData.height} />}

              {/* Weight */}
              {caseData.weight && <InfoRow icon={<FileText size={18} />} label="Weight" value={caseData.weight} />}

              {/* Complexion */}
              {caseData.complexion && <InfoRow icon={<FileText size={18} />} label="Complexion" value={caseData.complexion} />}

              {/* Jurisdiction */}
              {caseData.jurisdiction && <InfoRow icon={<MapPin size={18} />} label="Jurisdiction" value={caseData.jurisdiction} />}

            </div>

            {/* Identifying Marks */}
            {caseData.identifyingMarks && (
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Identifying Marks</h3>
                <p className="text-slate-700 text-sm leading-relaxed bg-slate-50 rounded-xl p-4 border border-slate-200">
                  {caseData.identifyingMarks}
                </p>
              </div>
            )}

            {/* Description */}
            {caseData.description && (
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Description</h3>
                <p className="text-slate-700 text-sm leading-relaxed bg-slate-50 rounded-xl p-4 border border-slate-200">
                  {caseData.description}
                </p>
              </div>
            )}

            {/* Family Contact */}
            {caseData.familyContact?.name && (
              <div className="pt-6 border-t border-slate-100">
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Family Contact</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <InfoRow icon={<User size={18} />} label="Name" value={caseData.familyContact.name} />
                  {caseData.familyContact.phone && (
                    <InfoRow icon={<Phone size={18} />} label="Phone" value={caseData.familyContact.phone} />
                  )}
                  {caseData.familyContact.address && (
                    <InfoRow icon={<MapPin size={18} />} label="Address" value={caseData.familyContact.address} />
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-slate-400 shrink-0">{icon}</span>
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-slate-800 font-medium text-sm mt-0.5">{value}</p>
      </div>
    </div>
  );
}
