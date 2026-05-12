import React, { useContext, useState } from "react";
import { 
  Snowflake, 
  Mail, 
  Lock, 
  ArrowRight, 
  Eye,
  EyeOff,
  User, 
  Phone,
  ShieldCheck,
  Bike,
  Store,
  Loader2
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { showAlert } from "../utils/AlertModal";
import { AppContext } from "../context/AppContext";
import axios from "axios";

const Register = () => {
  const navigate = useNavigate();
  const { backendUrl } = useContext(AppContext);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const inputStyle = {
    background: "rgba(255,255,255,0.8)",
    border: "1.5px solid #e2e8f0",
    borderRadius: "1.25rem",
    padding: "0.875rem 1.25rem",
    fontSize: "0.8125rem",
    width: "100%",
    outline: "none",
    transition: "all 0.2s ease",
    fontFamily: "Outfit, sans-serif"
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.65rem",
    fontWeight: "800",
    color: "#64748b",
    marginBottom: "0.375rem",
    marginLeft: "0.25rem",
    textTransform: "uppercase",
    letterSpacing: "0.05em"
  };

  const onSubmitHandler = async (e) => {
    try {
      e.preventDefault();
      setLoading(true);
      axios.defaults.withCredentials = true;

      const { data } = await axios.post(backendUrl + "/api/auth/signup", { name, email, password, phone });

      if (data.success) {
        showAlert("Account created! Please verify your email.", "success");
        // We need to pass the email to the verify page
        navigate("/verify-email", { state: { email } });
      } else {
        showAlert(data.message, "error");
      }
    } catch (error) {
      showAlert(error.response?.data?.message || error.message, "error");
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
      <div className="fixed top-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-100/40 blur-[120px] rounded-full z-0 pointer-events-none"></div>
      <div className="fixed bottom-[-5%] left-[-5%] w-[30%] h-[30%] bg-orange-100/30 blur-[100px] rounded-full z-0 pointer-events-none"></div>

      <div 
        className="w-full max-w-md relative z-10 p-6 md:p-8 rounded-[1.5rem] shadow-2xl overflow-hidden my-6"
        style={{
          background: "rgba(255,255,255,0.72)",
          backdropFilter: "blur(28px)",
          WebkitBackdropFilter: "blur(28px)",
          border: "2px solid rgba(255,255,255,0.9)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.06)"
        }}
      >
        {/* Header Section */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div 
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-blue-500/5 overflow-hidden bg-white border border-slate-50"
          >
            <img src="/favicon.png" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Join the Rescue
          </h1>
          <p className="text-slate-400 font-bold text-[9px] uppercase tracking-widest mt-0.5">
             Start your impact journey today
          </p>
        </div>

        <form className="flex flex-col gap-3.5" onSubmit={onSubmitHandler}>
          
          <div>
            <label style={labelStyle}>Full Name</label>
            <div className="relative group">
              <input 
                onChange={(e) => setName(e.target.value)}
                value={name}
                type="text" placeholder="Ibrahim Ali" style={inputStyle} className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label style={labelStyle}>Email</label>
              <div className="relative group">
                <input 
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                  type="email" placeholder="name@email.com" style={inputStyle} className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5" required />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Phone</label>
              <div className="relative group">
                <input 
                  onChange={(e) => setPhone(e.target.value)}
                  value={phone}
                  type="tel" placeholder="+92 3XX" style={inputStyle} className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5" required />
              </div>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Password</label>
            <div className="relative group">
              <input 
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                type={showPassword ? "text" : "password"} placeholder="••••••••" style={{ ...inputStyle, paddingRight: "2.75rem" }} className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5" required />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#FF8C00] transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="mt-3 w-full py-4 rounded-2xl bg-[#FF8C00] text-white font-black text-xs tracking-widest flex items-center justify-center gap-2 hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 active:scale-[0.98] group disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                CREATING ACCOUNT...
              </>
            ) : (
              <>
                CREATE ACCOUNT
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-[10px] text-slate-500 font-bold">
            ALREADY JOINED?{" "}
            <Link to="/login" className="text-[#FF8C00] font-black hover:underline tracking-widest ml-1">
              SIGN IN
            </Link>
          </p>
        </div>
      </div>

       {/* Brand Footer */}
       <div className="fixed bottom-4 text-slate-400 font-bold text-[8px] uppercase tracking-[0.2em] pointer-events-none">
        Powered by Saylani Welfare
      </div>
    </div>
  );
};

export default Register;


