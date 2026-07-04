import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Shield, Lock, Fingerprint, ArrowRight, ShieldCheck } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { loginUser, verifyAuthentication, generateRegOptions, verifyRegResponse } from "../../services/authService";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import loginImage from "../../assets/images/login.png"; // Assuming this still exists

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  // Role Tab State
  const [activeTab, setActiveTab] = useState("citizen"); // 'citizen', 'police', 'admin'

  // Form State
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Police Fingerprint Step State
  const [isFingerprintStep, setIsFingerprintStep] = useState(false);
  const [isRegistrationStep, setIsRegistrationStep] = useState(false);
  const [fingerprintUserId, setFingerprintUserId] = useState(null);
  const [authOptions, setAuthOptions] = useState(null);
  const [blockTimer, setBlockTimer] = useState(0);

  // Handle Countdown Timer
  useEffect(() => {
    let intervalId;
    if (blockTimer > 0) {
      intervalId = setInterval(() => {
        setBlockTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [blockTimer]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error on typing
    if (error) setError("");
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setError("");
    setFormData({ email: "", password: "" });
    setIsFingerprintStep(false);
    setIsRegistrationStep(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Map frontend tab names to backend role names
      let mappedRole = activeTab;
      if (activeTab === "citizen") mappedRole = "user";

      const res = await loginUser({ 
        ...formData, 
        requiredRole: mappedRole 
      });

      if (res.registrationRequired) {
        setIsRegistrationStep(true);
        setFingerprintUserId(res.userId);
        return;
      }

      // Handle regular login
      if (!res.fingerprintRequired) {
        login(res.user, res.token);
        
        // Role-based redirection
        if (res.user.role === 'admin') {
          navigate("/admin");
        } else if (res.user.role === 'police') {
          navigate("/police/dashboard");
        } else {
          navigate("/my-cases");
        }
        return; 
      }

      // Handle Police login step 1 success
      setIsFingerprintStep(true);
      setFingerprintUserId(res.userId);
      setAuthOptions(res.options);
      
    } catch (err) {
      console.error(err);
      if (err.response?.data?.timeLeft) {
          setBlockTimer(err.response.data.timeLeft);
          setError(err.response.data.message || `Login blocked. Try again in ${err.response.data.timeLeft}s.`);
      } else {
          setError(err.response?.data?.message || err.message || "Invalid email or password");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFingerprintSubmit = async (e) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      if (!authOptions) {
        throw new Error("Missing authentication options.");
      }

      // Step 2: Trigger WebAuthn API on the client
      const asseResp = await startAuthentication({ optionsJSON: authOptions });

      // Step 3: Verify the response on the server
      const res = await verifyAuthentication({
        userId: fingerprintUserId,
        credentialData: asseResp
      });

      login(res.user, res.token);

      // Role-based redirection
      if (res.user.role === 'admin') {
        navigate("/admin");
      } else if (res.user.role === 'police') {
        navigate("/police/dashboard");
      } else {
        navigate("/my-cases");
      }

    } catch (err) {
      console.error(err);
      if (err.response?.data?.timeLeft) {
          setBlockTimer(err.response.data.timeLeft);
          setError(err.response.data.message || `Login blocked. Try again in ${err.response.data.timeLeft}s.`);
      } else if (err.name === 'NotAllowedError') {
          setError("Biometric authentication was canceled or timed out.");
      } else {
          setError(err.message || "Biometric authentication failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegistrationSubmit = async (e) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const regOptions = await generateRegOptions(fingerprintUserId);
      const regResp = await startRegistration({ optionsJSON: regOptions.options });
      await verifyRegResponse({ userId: fingerprintUserId, credentialData: regResp });

      alert("Biometric setup complete! Please log in again to access your account.");
      handleTabChange(activeTab);
    } catch (err) {
      console.error(err);
      if (err.name === 'NotAllowedError') {
          setError("Biometric enrollment was canceled or timed out.");
      } else {
          setError(err.message || "Biometric enrollment failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Setup Role Tabs Data
  const roleTabs = [
    { id: "citizen", label: "Citizen", icon: <User className="w-4 h-4 mr-2" /> },
    { id: "police", label: "Police", icon: <Shield className="w-4 h-4 mr-2" /> },
    { id: "admin", label: "Admin", icon: <Lock className="w-4 h-4 mr-2" /> }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden">
      
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="w-full max-w-5xl bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden grid md:grid-cols-2 z-10 mx-4 border border-white/50">
        
        {/* Left Side - Visual/Branding */}
        <div className="hidden md:flex flex-col justify-center items-center p-12 bg-gradient-to-br from-purple-900 to-indigo-900 relative overflow-hidden">
           {/* Decorative circles */}
           <div className="absolute top-0 right-0 -tr-10 transform translate-x-1/2 -translate-y-1/2 w-64 h-64 border-4 border-white/10 rounded-full"></div>
           <div className="absolute bottom-0 left-0 transform -translate-x-1/2 translate-y-1/2 w-80 h-80 border-4 border-white/10 rounded-full"></div>
          
          <div className="z-10 text-center text-white">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-8 backdrop-blur-sm border border-white/30">
               <ShieldCheck className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-4xl font-extrabold mb-4 tracking-tight">People Finder</h2>
            <p className="text-purple-200 text-lg leading-relaxed max-w-sm mx-auto">
              A secure platform connecting citizens and authorities to track and find missing persons efficiently.
            </p>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          
          {/* Header */}
          <div className="mb-8 text-center">
            <h3 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h3>
            <p className="text-gray-500">Sign in to your account to continue</p>
          </div>

          {!isFingerprintStep && !isRegistrationStep ? (
            <>
              {/* Role Select Tabs */}
              <div className="flex justify-center mb-8 bg-gray-100/50 p-1.5 rounded-2xl">
                {roleTabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex-1 flex items-center justify-center py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-300 ${
                      activeTab === tab.id
                        ? "bg-white text-purple-700 shadow-sm ring-1 ring-gray-900/5"
                        : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-50/50 border border-red-200 text-red-600 text-sm rounded-2xl flex items-center animate-pulse">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 mr-2"></div>
                  {error}
                </div>
              )}

              {/* Main Login Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder={activeTab === 'police' ? "officer@police.gov" : "you@example.com"}
                      required
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 pl-11 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                    <User className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      required
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 pl-11 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                    <Lock className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
                  </div>
                  <div className="mt-2 text-right">
                    <Link to="/forgot-password" className="text-sm font-medium text-purple-600 hover:text-purple-500 transition-colors">
                      Forgot Password?
                    </Link>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full relative flex items-center justify-center bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3.5 rounded-xl transition-all duration-300 transform hover:-translate-y-0.5 shadow-lg hover:shadow-purple-500/30 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none mt-4"
                >
                  {isLoading ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Signing In...
                    </span>
                  ) : (
                    <span className="flex items-center">
                      Sign In {activeTab !== 'citizen' && `as ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </span>
                  )}
                </button>
              </form>

              {/* Registration Link (Only for Citizen) */}
              {activeTab === 'citizen' && (
                <p className="mt-8 text-center text-sm text-gray-600">
                  Don't have an account?{" "}
                  <Link to="/register" className="font-semibold text-purple-600 hover:text-purple-500 transition-colors bg-purple-50 px-3 py-1.5 rounded-lg ml-1">
                    Register Now
                  </Link>
                </p>
              )}
            </>
          ) : isRegistrationStep ? (
            /* Fingerprint Registration Step For First Time Admins/Police */
            <div className="animate-fade-in-up text-center space-y-6 flex flex-col items-center">
              <div className="w-24 h-24 bg-purple-50 rounded-full flex items-center justify-center shadow-inner border border-purple-100 mb-4">
                <Fingerprint className="w-12 h-12 text-purple-600 animate-pulse" />
              </div>
              
              <div>
                <h4 className="text-xl font-bold text-gray-900">Setup Biometric Security</h4>
                <p className="text-gray-500 mt-2 max-w-sm mx-auto text-sm">
                  First time login requires you to register your fingerprint or device biometric to secure this account.
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl mb-4 border border-red-100 max-w-sm w-full">
                  {error}
                </div>
              )}

              <div className="max-w-sm w-full space-y-4 pt-4">
                 
                 <div className="flex flex-col gap-3">
                   <button
                    type="button"
                    onClick={handleRegistrationSubmit}
                    disabled={isLoading}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-purple-500/30 transform hover:-translate-y-0.5 flex flex-row items-center justify-center gap-2"
                   >
                     {isLoading ? (
                        <>
                           <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                           </svg>
                           Registering...
                        </>
                     ) : (
                         <>
                             <Fingerprint className="w-5 h-5"/> Register Biometric
                         </>
                     )}
                   </button>

                   <button
                    type="button"
                    onClick={() => {
                        setIsRegistrationStep(false);
                    }}
                    className="w-full px-4 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium text-sm"
                   >
                     Cancel Setup
                   </button>
                 </div>
              </div>
            </div>
          ) : (
            /* Fingerprint Verification Step For Police */
            <div className="animate-fade-in-up text-center space-y-6 flex flex-col items-center">
              <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center shadow-inner border border-indigo-100 mb-4">
                <Fingerprint className="w-12 h-12 text-indigo-600 animate-pulse" />
              </div>
              
              <div>
                <h4 className="text-xl font-bold text-gray-900">Biometric Verification</h4>
                <p className="text-gray-500 mt-2 max-w-sm mx-auto text-sm">
                  Please verify your identity using your device's biometric sensor (Fingerprint, Windows Hello, or FaceID) to complete login.
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl mb-4 border border-red-100 max-w-sm w-full">
                  {error}
                </div>
              )}

              <div className="max-w-sm w-full space-y-4 pt-4">
                 
                 <div className="flex flex-col gap-3">
                   <button
                    type="button"
                    onClick={handleFingerprintSubmit}
                    disabled={isLoading || blockTimer > 0}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-indigo-500/30 transform hover:-translate-y-0.5 flex flex-row items-center justify-center gap-2"
                   >
                     {isLoading ? (
                        <>
                           <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                           </svg>
                           Authenticating...
                        </>
                     ) : (
                         <>
                             <Fingerprint className="w-5 h-5"/> {blockTimer > 0 ? `Try again in ${blockTimer}s` : "Scan Fingerprint"}
                         </>
                     )}
                   </button>

                   <button
                    type="button"
                    onClick={() => {
                        setIsFingerprintStep(false);
                    }}
                    className="w-full px-4 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium text-sm"
                   >
                     Cancel Login
                   </button>
                 </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
