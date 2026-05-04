import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../../services/authService";
import { User, Shield, Lock, ArrowRight, ShieldCheck } from "lucide-react";

export default function Register() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user" // Hardcoded to prevent privilege escalation
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Frontend Validation
    if (formData.name.length < 5) {
      setError("Name must be at least 5 characters long");
      setLoading(false);
      return;
    }

    const nameRegex = /^(?=.*[a-zA-Z])[a-zA-Z0-9 ]+$/;
    if (!nameRegex.test(formData.name)) {
      setError("Name must contain at least one letter and no special characters");
      setLoading(false);
      return;
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(formData.password)) {
      setError("Password must be at least 8 characters long and contain both letters and numbers");
      setLoading(false);
      return;
    }

    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      setLoading(false);
      return;
    }

    try {
      await registerUser(formData);
      navigate("/login", { state: { message: "Registration successful. Please log in." } });
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-900 pt-16">

      {/* Left side: branding/welcome text */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center px-12 xl:px-24 bg-gradient-to-br from-slate-900 via-slate-800 to-purple-900 relative overflow-hidden">
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
           <div className="absolute w-96 h-96 bg-purple-500 rounded-full blur-3xl -top-20 -left-20"></div>
           <div className="absolute w-96 h-96 bg-blue-500 rounded-full blur-3xl bottom-20 right-20"></div>
        </div>

        <div className="relative z-10 text-white">
          <div className="flex items-center gap-3 mb-8">
             <div className="w-12 h-12 bg-white/10 rounded-xl border border-white/20 flex items-center justify-center backdrop-blur-sm">
                <ShieldCheck size={28} className="text-purple-400" />
             </div>
             <h1 className="text-3xl font-bold tracking-tight">Family Connect</h1>
          </div>
          
          <h2 className="text-4xl xl:text-5xl font-extrabold leading-tight mb-6">
            Join the community.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-300">
              Help reunite families.
            </span>
          </h2>
          
          <p className="text-slate-300 text-lg max-w-md leading-relaxed mb-10">
            Create an account to report missing persons, upload photo evidence, or verify identities across our secure national database.
          </p>
          
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 text-slate-300">
               <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">✓</div>
               <span>Bank-level data encryption</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
               <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">✓</div>
               <span>Direct law enforcement integration</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right side: Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
          
          {/* Subtle background glow for mobile */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-purple-900/20 blur-[100px] rounded-full lg:hidden pointer-events-none"></div>

          <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 sm:p-10 shadow-2xl relative z-10">
            
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white tracking-tight mb-2">Create Account</h2>
              <p className="text-slate-400">Enter your details to register as a Citizen.</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-200">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Name Block */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300 tracking-wide">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User size={18} className="text-slate-500" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    required
                    minLength={5}
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                    placeholder="JohnDoe123"
                  />
                  {formData.name && formData.name.length < 5 && (
                    <p className="text-xs text-red-400 mt-1 ml-1">Name must be at least 5 characters long</p>
                  )}
                  {formData.name && formData.name.length >= 5 && !/^(?=.*[a-zA-Z])[a-zA-Z0-9 ]+$/.test(formData.name) && (
                    <p className="text-xs text-red-400 mt-1 ml-1">Name must contain at least one letter</p>
                  )}
                </div>
              </div>

              {/* Email Block */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300 tracking-wide">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User size={18} className="text-slate-500" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-sans"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              {/* Password Block */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300 tracking-wide">Secure Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={18} className="text-slate-500" />
                  </div>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl py-3.5 mt-4 transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-purple-600/20"
              >
                {loading ? "Creating Account..." : "Register Account"}
                {!loading && <ArrowRight size={18} />}
              </button>

            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-slate-400">
                Already have an account?{" "}
                <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
                  Sign In instead
                </Link>
              </p>
            </div>
            
            <p className="text-center mt-6 text-[10px] text-slate-500 uppercase tracking-widest font-semibold flex items-center justify-center gap-2">
               <Shield size={12} />
               Secure Citizen Registration
            </p>

          </div>

      </div>

    </div>
  );
}