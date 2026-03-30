import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { User, Mail, Lock, ShieldCheck, Save } from "lucide-react";

export default function Settings() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Updated Settings:", formData);
  };

  return (
    <AdminLayout title="Account Settings">
      <div className="max-w-3xl">
        
        <div className="bg-white shadow-sm border border-slate-200 rounded-2xl overflow-hidden">
        
          <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                <ShieldCheck size={24} />
            </div>
            <div>
                <h2 className="text-xl font-bold text-slate-800">Security Preferences</h2>
                <p className="text-sm text-slate-500">Manage your administrative account credentials.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Administrative Name</label>
                  <div className="relative">
                    <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Email Address</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your.email@example.com"
                      className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition shadow-sm"
                    />
                  </div>
                </div>
            </div>

            {/* Password Section */}
            <div className="pt-6 border-t border-slate-100 space-y-4">
               <div>
                  <h3 className="text-sm font-bold text-slate-800">Password Management</h3>
                  <p className="text-xs text-slate-500">Leave blank if you do not wish to change your current password.</p>
               </div>
               
               <div className="max-w-md space-y-2">
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">New Secret Password</label>
                 <div className="relative">
                    <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition shadow-sm"
                    />
                 </div>
                 <p className="text-[10px] text-slate-400 italic">Security Tip: Use a mix of characters and avoid common phrases.</p>
               </div>
            </div>

            {/* Action Bar */}
            <div className="pt-8 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm text-slate-400">Last activity 2 hours ago</span>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                >
                  <Save size={18} />
                  Update Credentials
                </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}