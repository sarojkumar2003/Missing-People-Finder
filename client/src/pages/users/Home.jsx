import { Link } from "react-router-dom";
import { UploadCloud, Fingerprint, ShieldCheck, ArrowRight, ScanFace, Search, Activity } from "lucide-react";
import HeroImage from "../../assets/images/hero-image.png";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-purple-200">

      {/* Hero Section */}
      <section className="relative bg-slate-900 border-b border-slate-800 overflow-hidden pt-32 pb-24 lg:pt-40 lg:pb-32">
        {/* Abstract Background Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-purple-600/20 blur-[100px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-blue-600/20 blur-[100px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">

            {/* Left Content */}
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm font-medium mb-6">
                <ScanFace size={16} />
                <span>AI-Powered Identity Verification</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
                Reconnect Lost Lives <br className="hidden sm:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">
                  With Their Families
                </span>
              </h1>

              <p className="mt-6 text-slate-300 text-lg sm:text-xl leading-relaxed max-w-xl">
                Family Connect securely reunites missing loved ones utilizing state-of-the-art face recognition and multi-agency verification frameworks.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mt-10">
                <Link
                  to="/upload-details"
                  className="inline-flex justify-center items-center gap-2 px-6 py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-xl transition-all shadow-lg shadow-purple-900/20 group"
                >
                  Report Missing Person
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/track-status"
                  className="inline-flex justify-center items-center px-6 py-3.5 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 hover:border-slate-600 text-white font-medium rounded-xl transition-all backdrop-blur-sm"
                >
                  Track Existing Case
                </Link>
              </div>
            </div>

            {/* Right Image Container */}
            <div className="relative lg:ml-auto w-full max-w-md lg:max-w-none mx-auto p-2 rounded-3xl bg-slate-800/50 border border-slate-700/50 backdrop-blur-sm shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 to-transparent rounded-3xl pointer-events-none" />
              <img
                src={HeroImage}
                alt="Family Connect Interface"
                className="w-full h-auto object-cover rounded-[1.25rem] shadow-inner bg-slate-900"
              />
            </div>

          </div>
        </div>
      </section>


      {/* Core Features Overview */}
      <section className="py-24 max-w-7xl mx-auto px-6 lg:px-8">

        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-purple-600 font-semibold tracking-wide uppercase text-sm mb-3">Core Infrastructure</h2>
          <h3 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
            How Family Connect Works
          </h3>
        </div>

        <div className="grid md:grid-cols-3 gap-8">

          {/* Feature 1 */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-lg hover:border-purple-200 hover:-translate-y-1 transition-all duration-300 group">
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6 border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <UploadCloud size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 hover:text-purple-700">
              Secure Uploads
            </h3>
            <p className="text-slate-600 text-base leading-relaxed">
              Families can safely report missing person data, high-resolution photos,
              and critical contextual metadata directly into our encrypted network.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-lg hover:border-purple-200 hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110" />
            <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-6 border border-purple-100 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <Fingerprint size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 hover:text-purple-700">
              AI Identity Matching
            </h3>
            <p className="text-slate-600 text-base leading-relaxed">
              Our continuous facial recognition engine scans uploaded profiles against
              public databases and agency records to surface high-probability matches instantly.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-lg hover:border-purple-200 hover:-translate-y-1 transition-all duration-300 group">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-6 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <ShieldCheck size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 hover:text-purple-700">
              Police Verification
            </h3>
            <p className="text-slate-600 text-base leading-relaxed">
              Potential AI matches are securely routed to authorized police personnel
              for manual review, finalizing identity before initiating family contact.
            </p>
          </div>

        </div>
      </section>

      {/* Police/Authority Section */}
      <section className="py-24 bg-slate-100 border-y border-slate-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-blue-600/5 -skew-x-12 transform translate-x-1/2" />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            <div className="order-2 lg:order-1">
              <div className="grid sm:grid-cols-2 gap-6">
                {[
                  {
                    title: "Field Biometrics",
                    desc: "Mobile forensic tools for on-site identity verification.",
                    icon: <Fingerprint className="text-blue-600" />
                  },
                  {
                    title: "Secure Terminal",
                    desc: "Dedicated unit dashboard with high-security clearance.",
                    icon: <ShieldCheck className="text-blue-600" />
                  },
                  {
                    title: "Registry Access",
                    desc: "Direct access to the centralized missing persons database.",
                    icon: <Search className="text-blue-600" />
                  },
                  {
                    title: "Ops Analytics",
                    desc: "Real-time tracking of case status and recovery metrics.",
                    icon: <Activity className="text-blue-600" />
                  }
                ].map((item, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-blue-300 transition-colors">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                      {item.icon}
                    </div>
                    <h4 className="font-bold text-slate-900 mb-2">{item.title}</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/10 border border-blue-600/20 text-blue-700 text-xs font-bold uppercase tracking-widest mb-6">
                Official Law Enforcement Portal
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight mb-6">
                Authorized Authority <br />
                <span className="text-blue-600">Command Center</span>
              </h2>
              <p className="text-slate-600 text-lg mb-8 leading-relaxed">
                Dedicated infrastructure for recognized police departments. Access advanced matching algorithms, forensic scanner interfaces, and inter-agency coordination tools in a highly secure environment.
              </p>

              <Link
                to="/login"
                className="inline-flex items-center gap-3 px-8 py-4 bg-slate-900 text-white hover:bg-slate-800 font-bold rounded-xl transition-all shadow-xl shadow-slate-900/20"
              >
                Access Officer Terminal
                <ArrowRight size={20} />
              </Link>
            </div>

          </div>
        </div>
      </section>


      {/* Emphasized Call to Action */}
      <section className="py-20 bg-slate-900 border-t border-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/40 via-slate-900 to-slate-900" />

        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-6">
            Help Someone Find Their Way Home
          </h2>
          <p className="text-slate-300 text-lg mb-10 max-w-2xl mx-auto">
            Whether you are reporting a missing loved one or you possess critical information
            to assist ongoing investigations, your action matters.
          </p>

          <Link
            to="/upload-details"
            className="inline-flex justify-center items-center px-8 py-4 bg-white text-slate-900 hover:bg-slate-100 font-bold rounded-xl transition-colors shadow-xl"
          >
            Report a Case System
          </Link>
        </div>
      </section>

    </div>
  );
}