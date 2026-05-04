import React from "react";
import { AlertTriangle, Phone, Calendar, User, MapPin } from "lucide-react";

export default function MissingPoster({ caseData }) {
  if (!caseData) return null;

  const API_URL = "http://localhost:5000";
  const photoUrl = caseData.photo
    ? caseData.photo.startsWith("http")
      ? caseData.photo
      : `${API_URL}${caseData.photo}`
    : null;

  return (
    <div className="hidden print:block bg-white text-black min-h-screen p-8 absolute top-0 left-0 w-full z-[9999]">
      <div className="border-8 border-red-600 p-8 h-full flex flex-col relative">
        
        {/* Banner */}
        <div className="bg-red-600 text-white text-center py-6 mb-8 uppercase tracking-widest font-black text-6xl">
          MISSING
        </div>

        {/* Header Name & Alert */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-black uppercase tracking-tight mb-2">
            {caseData.displayName || caseData.fullName || `Unknown ${caseData.gender}`}
          </h1>
          <p className="text-xl font-bold uppercase tracking-widest text-red-600">
            Case ID: {caseData._id}
          </p>
        </div>

        {/* Main Content */}
        <div className="flex gap-8 mb-8">
          <div className="w-1/2">
            {photoUrl ? (
              <img src={photoUrl} alt="Missing" className="w-full h-[450px] object-cover border-4 border-black" />
            ) : (
              <div className="w-full h-[450px] bg-gray-200 border-4 border-black flex items-center justify-center">
                <User size={100} className="text-gray-400" />
              </div>
            )}
          </div>
          
          <div className="w-1/2 flex flex-col justify-center">
            <h2 className="text-2xl font-black uppercase border-b-4 border-black pb-2 mb-4">Vital Statistics</h2>
            <div className="space-y-4 text-xl">
              <p><span className="font-bold">Age:</span> {caseData.age || "Unknown"}</p>
              <p><span className="font-bold">Gender:</span> <span className="capitalize">{caseData.gender || "Unknown"}</span></p>
              <p><span className="font-bold">Height:</span> {caseData.height || "Unknown"}</p>
              <p><span className="font-bold">Weight:</span> {caseData.weight || "Unknown"}</p>
              <p><span className="font-bold">Complexion:</span> {caseData.complexion || "Unknown"}</p>
              <p><span className="font-bold">Identifying Marks:</span> {caseData.identifyingMarks || "None listed"}</p>
            </div>
          </div>
        </div>

        {/* Circumstances */}
        <div className="mb-auto">
          <h2 className="text-2xl font-black uppercase bg-black text-white px-4 py-2 inline-block mb-4">Last Seen Details</h2>
          <div className="text-xl space-y-2 mb-6 border-l-4 border-red-600 pl-4 py-2 bg-red-50">
            {caseData.lastSeenDate && (
              <p className="flex items-center gap-2"><Calendar size={24} className="text-red-600"/> <span className="font-bold">Date:</span> {new Date(caseData.lastSeenDate).toLocaleDateString()}</p>
            )}
            {caseData.lastSeenLocation && (
              <p className="flex items-center gap-2"><MapPin size={24} className="text-red-600"/> <span className="font-bold">Location:</span> {caseData.lastSeenLocation}</p>
            )}
          </div>
          <p className="text-lg leading-relaxed"><span className="font-bold">Description/Circumstances:</span> {caseData.description || "No further details provided."}</p>
        </div>

        {/* Footer / Contact */}
        <div className="mt-8 border-t-8 border-black pt-6 text-center">
          <h2 className="text-3xl font-black uppercase mb-4 flex items-center justify-center gap-3">
            <AlertTriangle size={36} className="text-red-600" /> If you have any information
          </h2>
          <p className="text-2xl font-bold uppercase mb-2">Please contact local authorities immediately</p>
          <div className="text-4xl font-black tracking-widest text-red-600 flex items-center justify-center gap-2 mt-4 bg-red-100 py-4 border-4 border-red-600">
             <Phone size={36} /> DIAL EMERGENCY
          </div>
        </div>

      </div>
    </div>
  );
}
