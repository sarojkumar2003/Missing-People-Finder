import { useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AppRoutes from "./routes/AppRoutes";
import { Toaster } from "react-hot-toast";

function App() {
  const location = useLocation();
  const isDashboardPath = location.pathname.startsWith("/admin") || location.pathname.startsWith("/police");

  return (
    <div className="min-h-screen flex flex-col">

      {/* Navbar - Hidden for dashboard pages (Admin/Police) */}
      {!isDashboardPath && <Navbar />}

      {/* Main Content - No top padding for dashboard pages */}
      <main className={`flex-grow ${!isDashboardPath ? "pt-16" : ""}`}>
        <AppRoutes />
      </main>

      {/* Footer - Hidden for dashboard pages */}
      {!isDashboardPath && <Footer />}

      <Toaster position="top-right" />
    </div>
  );
}

export default App;