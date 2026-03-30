import { HeartHandshake, BrainCircuit, Users, Shield } from "lucide-react";
import aboutImage from "../../assets/images/about.png";

export default function About() {
  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20 font-sans">

      <div className="max-w-6xl mx-auto px-6 lg:px-8">

        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-100 border border-purple-200 text-purple-700 text-xs font-bold uppercase tracking-widest mb-6">
            <Shield size={14} />
            <span>Our Purpose</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-6">
            About Family Connect
          </h1>

          <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
            A specialized digital infrastructure designed to reunite missing individuals 
            with their families utilizing secure verification ecosystems.
          </p>
        </div>

        {/* Mission Showcase */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center mb-24">
          
          {/* Mission Text */}
          <div className="order-2 lg:order-1">
            <h2 className="text-3xl font-bold text-slate-900 mb-6">
              The Mission We Serve
            </h2>

            <div className="space-y-5 text-slate-600 text-lg leading-relaxed">
              <p>
                Every year, thousands of people go missing, leaving families in distress and 
                agencies overwhelmed. Our mission is to bridge this operational gap by creating 
                a centralized, secure digital platform where families, authorized personnel, 
                and communities can collaborate.
              </p>

              <p>
                By integrating AI-powered identity verification, high-speed reporting workflows, 
                and direct police access, Family Connect dramatically increases the probability 
                of locating missing persons safely and efficiently.
              </p>
            </div>
            
            <div className="mt-8 flex items-center gap-4 py-4 px-5 bg-purple-50 border-l-4 border-purple-600 rounded-r-xl">
               <HeartHandshake className="text-purple-600 shrink-0" size={28} />
               <p className="text-sm font-medium text-slate-800">
                 Committed to uniting families through technological intervention.
               </p>
            </div>
          </div>

          {/* Mission Image */}
          <div className="order-1 lg:order-2 w-full h-full min-h-[300px] rounded-3xl p-2 bg-slate-800 border border-slate-700 shadow-2xl overflow-hidden relative group">
             <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-transparent pointer-events-none group-hover:opacity-100 opacity-50 transition-opacity duration-500" />
            <img
              src={aboutImage}
              alt="Family Connect Illustration"
              className="w-full h-full object-cover rounded-[1.25rem] bg-white transition-transform duration-700 group-hover:scale-105"
            />
          </div>

        </div>


        {/* Core Pillars Grid */}
        <div className="pt-16 border-t border-slate-200">

          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900">
              How The Platform Works
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">

            {/* Pillar 1 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-5 border border-blue-100">
                <Users size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                Secure Reporting
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Families can initiate comprehensive missing person reports, uploading structural data 
                vital for subsequent identification without public exposure.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-5 border border-purple-100">
                <BrainCircuit size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                Algorithmic Matching
              </h3>
              <p className="text-slate-600 leading-relaxed">
                The core system leverages deep learning models to cross-reference facial topologies 
                against unidentified individual databases autonomously.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-5 border border-emerald-100">
                <HeartHandshake size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                Regulated Reconnection
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Once a match achieves statistical significance, authorities take control of the 
                reconnection workflow ensuring absolute physical safety.
              </p>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}