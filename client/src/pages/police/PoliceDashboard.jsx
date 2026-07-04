import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PoliceLayout from "../../components/police/PoliceLayout";
import { getPoliceCases, updatePoliceLocation } from "../../services/policeService";
import { 
  FileText, 
  ShieldCheck, 
  Search,
  AlertCircle,
  Activity,
  ArrowUpRight,
  UserCheck,
  Navigation,
  Globe,
  Cpu,
  Monitor,
  Phone,
  MapPin,
  Crosshair
} from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../../styles/PoliceDashboard.css";
import useSystemLocation from "../../hooks/useSystemLocation";

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom police icon (blue)
const policeIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Forensic Components
import CaseMap from "../../components/forensics/CaseMap";
import ImageForensics from "../../components/forensics/ImageForensics";
import TelecomIntercept from "../../components/forensics/TelecomIntercept";
import LiveFootage from "../../components/forensics/LiveFootage";
import SocialFootprint from "../../components/forensics/SocialFootprint";
import PhoneLocator from "../../components/forensics/PhoneLocator";

export default function PoliceDashboard() {
  const navigate = useNavigate();
  const systemLocation = useSystemLocation("Downtown Sector 4");
  const locationCoords = systemLocation.coords;
  const locationName = systemLocation.name;
  const [cases, setCases] = useState([]);
  const [activeForensicTool, setActiveForensicTool] = useState("map");
  const [stats, setStats] = useState({
    activeCases: 0,
    urgentCases: 0,
    matchedCases: 0,
    totalAssigned: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPoliceData = async () => {
      try {
        const res = await getPoliceCases();
        const allCases = res.data || [];
        setCases(allCases);

        // Calculate stats
        setStats({
          activeCases: allCases.filter(c => c.verificationStatus !== "Matched" && c.verificationStatus !== "Recovered").length,
          urgentCases: allCases.filter(c => c.verificationStatus === "Pending" && c.age < 12).length,
          matchedCases: allCases.filter(c => c.verificationStatus === "Matched").length,
          totalAssigned: allCases.length
        });

      } catch (error) {
        console.error("Police Dashboard Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPoliceData();
  }, []);

  // Real-time location reporting
  useEffect(() => {
    if (locationCoords) {
      const reportLoc = async () => {
        try {
          await updatePoliceLocation({
            lat: locationCoords.lat,
            lng: locationCoords.lng,
            name: locationName
          });
        } catch (err) {
          console.error("Failed to report location:", err);
        }
      };
      
      reportLoc();
      const interval = setInterval(reportLoc, 60000); // Update every minute
      return () => clearInterval(interval);
    }
  }, [locationCoords, locationName]);

  const policeStats = [
    { 
        title: "Active Reports", 
        value: stats.activeCases, 
        icon: <FileText size={22} />, 
        color: "text-blue-600", 
        bg: "bg-blue-50",
        desc: "Requires immediate attention",
        path: "/police/cases"
    },
    { 
        title: "Urgent (Under 12)", 
        value: stats.urgentCases, 
        icon: <AlertCircle size={22} />, 
        color: "text-rose-600", 
        bg: "bg-rose-50",
        desc: "Priority age category",
        path: "/police/cases"
    },
    { 
        title: "Successfully Matched", 
        value: stats.matchedCases, 
        icon: <UserCheck size={22} />, 
        color: "text-emerald-600", 
        bg: "bg-emerald-50",
        desc: "Awaiting final recovery",
        path: "/police/management"
    },
    { 
        title: "Total Tracked", 
        value: stats.totalAssigned, 
        icon: <Navigation size={22} />, 
        color: "text-amber-600", 
        bg: "bg-amber-50",
        desc: "Cases in your jurisdiction",
        path: "/police/cases"
    }
  ];

  if (loading) {
    return (
      <PoliceLayout title="Officer Terminal">
        <div className="flex items-center justify-center p-24">
          <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-blue-700"></div>
        </div>
      </PoliceLayout>
    );
  }

  return (
    <PoliceLayout title="Operational Unit Dashboard">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 mb-10">
        {policeStats.map((stat, i) => (
          <div 
            key={i} 
            className="police-stat-card cursor-pointer group"
            onClick={() => navigate(stat.path)}
          >
            <div className={`police-icon-box ${stat.bg} ${stat.color} mb-5 shadow-sm group-hover:scale-110 transition-transform`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">{stat.title}</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
              <p className="text-xs text-slate-500 mt-2 font-medium">{stat.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-3 gap-10">
        <div className="2xl:col-span-2 space-y-8">
          {/* Priority Cases */}
          <div className="police-table-container">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Priority Missing Reports</h3>
                <p className="text-sm text-slate-500 mt-0.5">Identify and verify latest reported persons</p>
              </div>
              <button 
                onClick={() => navigate("/police/cases")}
                className="text-sm font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1"
              >
                Expand View <ArrowUpRight size={16} />
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="police-table">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Age</th>
                    <th>Last Location</th>
                    <th>Priority</th>
                    <th>Time Reported</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cases.length > 0 ? (
                    cases.slice(0, 6).map((c, i) => (
                      <tr key={c._id || i} className="hover:bg-slate-50 transition-colors">
                        <td className="font-bold text-slate-900">
                          {c.displayName || c.fullName || `Unknown ${c.gender || ''} (${c.age || '??'} yrs)`}
                        </td>
                        <td>{c.age}</td>
                        <td className="text-slate-600">{c.lastSeenLocation || "Unknown"}</td>
                        <td>
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                            c.age < 12 ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {c.age < 12 ? 'High' : 'Medium'}
                          </span>
                        </td>
                        <td className="text-slate-500 font-bold">
                          {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td>
                          <button 
                            onClick={() => navigate(`/police/case-details/${c._id}`)}
                            className="police-btn police-btn-primary !p-2"
                            title="View Case Details"
                          >
                            <Activity size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-10 text-slate-400 font-medium">
                        No reports found in system.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Verification Widget */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
             <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-slate-800">Field Verification</h3>
                    <p className="text-sm text-slate-500">Quickly check identity against registry</p>
                </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button 
                  onClick={() => navigate("/police/scanner")}
                  className="flex items-center gap-4 p-5 rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all text-left group"
                >
                    <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <Search size={24} />
                    </div>
                    <div>
                        <p className="font-bold text-slate-800">Scanner View</p>
                        <p className="text-xs text-slate-500">Enable camera for auto-match</p>
                    </div>
                </button>
                <button 
                  onClick={() => navigate("/police/registry")}
                  className="flex items-center gap-4 p-5 rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all text-left group"
                >
                    <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <UserCheck size={24} />
                    </div>
                    <div>
                        <p className="font-bold text-slate-800">Manual ID Check</p>
                        <p className="text-xs text-slate-500">Lookup by reference number</p>
                    </div>
                </button>
             </div>
          </div>
        </div>

        {/* Action Sidebar */}
        <div className="space-y-8">
          <div className="bg-[#0f172a] rounded-2xl overflow-hidden text-white relative">
            {/* Live Google-tile Map */}
            <div style={{ height: "200px", position: "relative" }}>
              {locationCoords ? (
                <MapContainer
                  center={[locationCoords.lat, locationCoords.lng]}
                  zoom={15}
                  zoomControl={false}
                  scrollWheelZoom={false}
                  dragging={false}
                  style={{ height: "200px", width: "100%" }}
                >
                  <TileLayer
                    url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
                    attribution="&copy; Google Maps"
                  />
                  <Circle
                    center={[locationCoords.lat, locationCoords.lng]}
                    radius={80}
                    pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.15, weight: 2 }}
                  />
                  <Marker position={[locationCoords.lat, locationCoords.lng]} icon={policeIcon}>
                    <Popup>📍 Your Live Location</Popup>
                  </Marker>
                </MapContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center bg-slate-800 gap-3">
                  <Crosshair className="text-blue-400 animate-pulse" size={36} />
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Acquiring GPS Signal…</p>
                  <p className="text-[10px] text-slate-600">Allow location in browser</p>
                </div>
              )}
              {/* Overlay badge */}
              <div className="absolute top-2 left-2 z-[999] flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-lg">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className="text-[9px] font-bold text-white uppercase tracking-widest">LIVE GPS</span>
              </div>
            </div>

            <div className="p-5 relative z-10">
                <h3 className="text-lg font-bold mb-0.5">Unit Status</h3>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-4">Active Duty</p>
                
                <div className="space-y-3 mb-5">
                    <div className="flex justify-between items-center text-sm font-bold">
                        <span className="text-slate-400 flex items-center gap-1.5"><MapPin size={12} /> Patrol Area</span>
                        <span className="text-right truncate ml-2 max-w-[150px] text-emerald-400">{locationName}</span>
                    </div>
                    {locationCoords && (
                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                        <span>LAT {locationCoords.lat.toFixed(5)}</span>
                        <span>LNG {locationCoords.lng.toFixed(5)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-sm font-bold">
                        <span className="text-slate-400">Next Briefing</span>
                        <span>14:00 PM (In 2h)</span>
                    </div>
                </div>

                <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-2xl border border-white/5 w-fit">
                    <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_#10b981]"></div>
                    <span className="text-[10px] font-bold tracking-widest">ON DUTY</span>
                </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
             <h4 className="text-sm font-bold text-slate-800 mb-6 uppercase tracking-widest">Team Bulletin</h4>
             <div className="space-y-5">
                {[
                  { title: "System Update", time: "2h ago", text: "Biometric database sync completed.", color: "bg-blue-500", path: "/police/alerts" },
                  { title: "Urgent Case", time: "4h ago", text: "New high-priority report in Sector 2.", color: "bg-rose-500", path: "/police/alerts" },
                  { title: "Network Info", time: "1d ago", text: "Cloud sync will be down for 5m at midnight.", color: "bg-amber-500", path: "/police/alerts" }
                ].map((item, i) => (
                  <div 
                    key={i} 
                    className="flex gap-4 cursor-pointer hover:translate-x-1 transition-transform"
                    onClick={() => navigate(item.path)}
                  >
                    <div className={`w-1 h-auto ${item.color} rounded-full`}></div>
                    <div>
                        <div className="flex justify-between items-center gap-4">
                            <p className="text-sm font-bold text-slate-800">{item.title}</p>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">{item.time}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 font-medium">{item.text}</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
      {/* Tactical Forensic Suite */}
      <div className="mt-12">
        <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                <Cpu size={24} />
            </div>
            <div>
                <h2 className="text-2xl font-black text-slate-900">Tactical Forensic Suite</h2>
                <p className="text-sm text-slate-500 font-medium">Advanced OSINT & Biometric Investigation Tools</p>
            </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            {/* Tool Navigation */}
            <div className="xl:col-span-1 space-y-3">
                {[
                    { id: "map", label: "Live Case Map", icon: <Globe size={18} />, desc: "Global case distribution" },
                    { id: "phone", label: "Phone Locator", icon: <Phone size={18} />, desc: "Instant Region Search" },
                    { id: "intercept", label: "Telecom Intercept", icon: <Navigation size={18} />, desc: "GSM Triangulation" },
                    { id: "visual", label: "Image Analysis", icon: <Monitor size={18} />, desc: "AI Detection & Lab" },
                    { id: "footage", label: "Field Footage", icon: <Activity size={18} />, desc: "Live Tactical Feeds" },
                    { id: "social", label: "Digital Footprint", icon: <Search size={18} />, desc: "Social Media OSINT" }
                ].map((tool) => (
                    <button 
                        key={tool.id}
                        onClick={() => setActiveForensicTool(tool.id)}
                        className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all text-left border ${
                            activeForensicTool === tool.id 
                            ? 'bg-slate-900 border-slate-900 text-white shadow-xl translate-x-2' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-slate-50'
                        }`}
                    >
                        <div className={`p-2 rounded-lg ${activeForensicTool === tool.id ? 'bg-white/10' : 'bg-slate-100'}`}>
                            {tool.icon}
                        </div>
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest">{tool.label}</p>
                            <p className="text-[10px] opacity-60 font-medium">{tool.desc}</p>
                        </div>
                    </button>
                ))}
            </div>

            {/* Tool Viewport */}
            <div className="xl:col-span-3 min-h-[500px] animate-in fade-in duration-500">
                {activeForensicTool === "map" && <CaseMap cases={cases} height="500px" />}
                {activeForensicTool === "phone" && <PhoneLocator />}
                {activeForensicTool === "intercept" && <TelecomIntercept />}
                {activeForensicTool === "visual" && <ImageForensics imageUrl={cases[0]?.photo ? (cases[0].photo.startsWith('http') ? cases[0].photo : `http://localhost:5000${cases[0].photo}`) : null} />}
                {activeForensicTool === "footage" && <LiveFootage />}
                {activeForensicTool === "social" && <SocialFootprint />}
            </div>
        </div>
      </div>
    </PoliceLayout>
  );
}
