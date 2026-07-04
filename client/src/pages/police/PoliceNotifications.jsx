import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PoliceLayout from "../../components/police/PoliceLayout";
import { 
  Bell, 
  Shield, 
  AlertTriangle, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  Info,
  ChevronRight,
  Zap,
  Radio,
  Loader2
} from "lucide-react";
import { getTacticalAlerts } from "../../services/policeService";
import useSystemLocation from "../../hooks/useSystemLocation";

export default function PoliceNotifications() {
  const navigate = useNavigate();
  const systemLocation = useSystemLocation("Sector 4");
  const [activeFilter, setActiveFilter] = useState("all");
  const [logStatus, setLogStatus] = useState("");
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await getTacticalAlerts();
        // Combine real alerts with some system defaults if needed
        const systemAlerts = [
          {
            id: 'sys-1',
            type: "SYSTEM_UPDATE",
            title: "Registry Sync Complete",
            message: "Forensic database and biometric registries synchronized. 42 new missing person records updated.",
            time: "45 mins ago",
            location: "Digital HQ",
            icon: <Zap size={20} className="text-blue-500" />,
            bg: "bg-blue-50 border-blue-100",
            status: "info"
          },
          {
            id: 'sys-2',
            type: "CRITICAL_ALERT",
            title: "Jurisdictional Emergency",
            message: "Heavy flooding in Sector 9. Temporary suspension of field search operations in the area.",
            time: "3 hours ago",
            location: "Sector 9, Outer Ring",
            icon: <Radio size={20} className="text-amber-500" />,
            bg: "bg-amber-50 border-amber-100",
            status: "warning"
          }
        ];
        
        // Map backend icon strings to components
        const mappedRealAlerts = res.data.map(a => ({
          ...a,
          icon: a.type === "HIGH_PRIORITY" ? <AlertTriangle size={20} className="text-red-500" /> :
                a.type === "FOUND_MATCH" ? <CheckCircle2 size={20} className="text-emerald-500" /> :
                <Info size={20} className="text-blue-500" />
        }));

        setAlerts([...mappedRealAlerts, ...systemAlerts]);
      } catch (error) {
        console.error("Failed to fetch alerts:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  const handleAlertClick = (alert) => {
    if (alert.caseId) {
      navigate(`/police/case-details/${alert.caseId}`);
    }
  };

  const handleLoadHistory = () => {
    setLogStatus("Historical logs are being archived. Access to logs older than 30 days is currently restricted.");
    setTimeout(() => setLogStatus(""), 5000);
  };

  const filteredAlerts = activeFilter === "all" ? alerts : alerts.filter(a => a.status === activeFilter);

  return (
    <PoliceLayout>
      <div className="p-8 max-w-5xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Bell size={22} />
              </div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Tactical Alert Stream</h1>
            </div>
            <p className="text-slate-500 font-medium italic">Mission-Critical Intelligence & Jurisdictional Updates</p>
          </div>

          <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            {["all", "active", "resolved", "warning"].map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeFilter === f 
                  ? "bg-slate-900 text-white shadow-lg" 
                  : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </header>

        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Shield size={14} /> LIVE TACTICAL BROADCAST
            </h3>
            <div className="flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{systemLocation.name} ACTIVE</span>
            </div>
          </div>

          {logStatus && (
            <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
              <Info size={18} className="text-blue-400" />
              <span className="text-xs font-bold uppercase tracking-wider">{logStatus}</span>
            </div>
          )}

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 grayscale opacity-50">
               <Loader2 size={40} className="animate-spin text-blue-600 mb-4" />
               <p className="text-[10px] font-black uppercase tracking-[0.3em]">Synchronizing Tactical Feeds...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.length === 0 ? (
                 <div className="bg-white rounded-[2rem] p-20 border border-slate-200 text-center">
                   <Radio size={48} className="mx-auto text-slate-100 mb-4" />
                   <p className="text-slate-400 font-bold uppercase tracking-widest">No alerts matching filter criteria</p>
                </div>
              ) : filteredAlerts.map((alert) => (
                <div 
                  key={alert.id}
                  onClick={() => handleAlertClick(alert)}
                  className={`group p-6 rounded-[2rem] border transition-all hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-1 relative overflow-hidden cursor-pointer ${alert.bg}`}
                >
                  {/* Visual Status Indicator */}
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${
                    alert.status === 'active' ? 'bg-red-500' : 
                    alert.status === 'resolved' ? 'bg-emerald-500' : 
                    alert.status === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                  }`} />

                  <div className="flex items-start gap-6">
                    <div className={`w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center shrink-0 border border-inherit`}>
                      {alert.icon}
                    </div>

                    <div className="flex-grow">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-3">
                           <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{alert.type}</span>
                           <span className="w-1 h-1 rounded-full bg-slate-300" />
                           <h2 className="text-lg font-black text-slate-900 tracking-tight">{alert.title}</h2>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400">
                          <div className="flex items-center gap-1.5">
                            <Clock size={12} /> {alert.time}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin size={12} /> {alert.location}
                          </div>
                        </div>
                      </div>
                      <p className="text-slate-600 font-medium leading-relaxed max-w-3xl">
                        {alert.message}
                      </p>
                    </div>

                    <div className="hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white/50 group-hover:bg-white transition-colors">
                      <ChevronRight size={20} className="text-slate-400 group-hover:text-slate-900 transition-colors" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-10 flex justify-center">
             <button 
                onClick={handleLoadHistory}
                className="px-8 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-slate-900 hover:text-white transition-all shadow-lg active:scale-95"
             >
                Load Historical Operations Log
             </button>
          </div>
        </div>
      </div>
    </PoliceLayout>
  );
}
