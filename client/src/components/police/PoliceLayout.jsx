import PoliceSidebar from "./PoliceSidebar";
import PoliceHeader from "./PoliceHeader";
import "../../styles/PoliceDashboard.css";

export default function PoliceLayout({ children, title }) {
  return (
    <div className="police-layout">
      {/* Sidebar - fixed */}
      <PoliceSidebar />

      {/* Main Content Area */}
      <main className="police-main">
        <PoliceHeader title={title} />
        
        <div className="police-content">
          {children}
        </div>
      </main>
    </div>
  );
}
