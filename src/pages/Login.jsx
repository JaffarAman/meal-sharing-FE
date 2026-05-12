import React, { useContext, useState } from "react";
import { 
  Snowflake, 
  Mail, 
  Lock, 
  ArrowRight, 
  Eye,
  EyeOff,
  User, 
  ShieldCheck, 
  Bike, 
  Store,
  Loader2
} from "lucide-react";
import { toast } from "react-hot-toast";
import { showAlert } from "../utils/AlertModal";
import { Link, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import axios from "axios";

const Login = () => {
  const navigate = useNavigate();
  const { backendUrl, setIsLoggedin, getAuthState } = useContext(AppContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const inputStyle = {
    background: "rgba(255,255,255,0.8)",
    border: "1.5px solid #e2e8f0",
    borderRadius: "1.25rem",
    padding: "0.875rem 1.25rem",
    fontSize: "0.875rem",
    width: "100%",
    outline: "none",
    transition: "all 0.2s ease",
    fontFamily: "Outfit, sans-serif"
  };

  const onSubmitHandler = async (e) => {
    try {
      e.preventDefault();
      setLoading(true);
      
      const { data } = await axios.post(backendUrl + "/api/auth/login", { email, password });

      if (data.success) {
        // Fetch and sync global auth state
        await getAuthState();
        
        // Final verification to ensure state is ready
        const authData = await axios.get(backendUrl + "/api/auth/is-auth");
        
        if (authData.data.success) {
          setIsLoggedin(true);
          toast.success("Welcome back!");
          const userRole = authData.data.user.role;
          
          // Small delay to ensure AppContext state is flushed if needed
          setTimeout(() => {
            if (userRole === "admin") navigate("/admin");
            else if (userRole === "branch") navigate("/manager");
            else if (userRole === "foodRider") navigate("/rider");
            else navigate("/donater");
          }, 100);
        } else {
          showAlert("Login successful but failed to verify session. Please try again.", "error");
        }
      } else {
        showAlert(data.message || "Invalid credentials", "error");
      }
    } catch (error) {
      console.error("Login Error:", error);
      showAlert(error.response?.data?.message || "Login failed. Please check your network and credentials.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center p-4 bg-[#f3f7fa] overflow-y-auto"
      style={{ fontFamily: "Outfit, sans-serif" }}
    >
      {/* Background blobs */}
      <div className="fixed top-[-10%] right-[-5%] w-[40%] h-[40%] bg-orange-100/40 blur-[120px] rounded-full z-0 pointer-events-none"></div>
      <div className="fixed bottom-[-5%] left-[-5%] w-[30%] h-[30%] bg-blue-100/30 blur-[100px] rounded-full z-0 pointer-events-none"></div>

      <div 
        className="w-full max-w-sm relative z-10 p-6 md:p-8 rounded-[1.5rem] shadow-2xl overflow-hidden my-8"
        style={{
          background: "rgba(255,255,255,0.7)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1.5px solid rgba(255,255,255,0.8)",
          boxShadow: "0 20px 50px rgba(0,0,0,0.05)"
        }}
      >
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-6">
          <div 
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-orange-500/10 overflow-hidden bg-white border border-slate-100"
          >
            <img src="/saylani logo.png" alt="Saylani Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight text-center">
            Saylani Meal Sharing
          </h1>
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">
            Sign in to continue
          </p>
        </div>

        <form className="flex flex-col gap-4" onSubmit={onSubmitHandler}>
          <div className="relative group">
            <input 
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              type="email" 
              placeholder="Email" 
              style={inputStyle}
              className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5"
              required
            />
          </div>

          <div className="relative group">
            <input 
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              type={showPassword ? "text" : "password"} 
              placeholder="Password" 
              style={{ ...inputStyle, paddingRight: "2.75rem" }}
              className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#FF8C00] transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="flex justify-between items-center px-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#FF8C00] focus:ring-[#FF8C00]" />
              <span className="text-[10px] font-bold text-slate-500">Remember me</span>
            </label>
            <Link to="/forgot-password" size="18" className="text-[10px] font-bold text-[#FF8C00] hover:underline">Forgot?</Link>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="mt-2 w-full py-3.5 rounded-2xl bg-[#FF8C00] text-white font-black text-xs tracking-widest flex items-center justify-center gap-2 hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 active:scale-[0.98] group disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                SIGNING IN...
              </>
            ) : (
              <>
                SIGN IN
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-slate-500 font-bold">
            New here?{" "}
            <Link to="/register" className="text-[#FF8C00] font-black hover:underline uppercase tracking-wider ml-1">
              Sign up
            </Link>
          </p>
        </div>
      </div>

      {/* Brand Footer */}
      <div className="fixed bottom-6 text-slate-400 font-bold text-[9px] uppercase tracking-[0.2em] pointer-events-none">
        Powered by Saylani Welfare
      </div>
    </div>
  );
};

export default Login;
