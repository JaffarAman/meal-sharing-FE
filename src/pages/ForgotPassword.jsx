import React, { useContext, useState } from 'react';
import { ArrowLeft, ArrowRight, Mail, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { toast } from 'react-hot-toast';
import { showAlert } from '../utils/AlertModal';
import axios from 'axios';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const { backendUrl } = useContext(AppContext);
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const inputStyle = {
        background: "rgba(255,255,255,0.8)",
        border: "1.5px solid #e2e8f0",
        borderRadius: "1.25rem",
        padding: "1rem 1.25rem",
        fontSize: "0.875rem",
        width: "100%",
        outline: "none",
        transition: "all 0.2s ease",
    };

    const onSubmitHandler = async (e) => {
        try {
            e.preventDefault();
            setLoading(true);
            const { data } = await axios.post(backendUrl + '/api/auth/forget-password', { email });
            if (data.success) {
                showAlert("OTP sent successfully!", "success");
                navigate('/reset-password', { state: { email } });
            } else {
                showAlert(data.message, "error");
            }
        } catch (error) {
            showAlert(error.response?.data?.message || error.message, "error");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#f3f7fa]" style={{ fontFamily: "Outfit, sans-serif" }}>
             {/* Background blobs */}
             <div className="fixed top-[-10%] right-[-5%] w-[40%] h-[40%] bg-orange-100/40 blur-[120px] rounded-full z-0 pointer-events-none"></div>
            <div className="fixed bottom-[-5%] left-[-5%] w-[30%] h-[30%] bg-blue-100/30 blur-[100px] rounded-full z-0 pointer-events-none"></div>

            <div 
                className="w-full max-w-sm relative z-10 p-8 rounded-[1.5rem] shadow-2xl"
                style={{
                    background: "rgba(255,255,255,0.75)",
                    backdropFilter: "blur(24px)",
                    WebkitBackdropFilter: "blur(24px)",
                    border: "1.5px solid rgba(255,255,255,0.8)",
                }}
            >
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-xl bg-white border border-slate-100">
                        <Mail className="text-[#FF8C00]" size={32} />
                    </div>
                    <h1 className="text-2xl font-black text-slate-900">Forgot Password</h1>
                    <p className="text-slate-500 font-bold text-[10px] mt-2 text-center uppercase tracking-widest leading-loose">
                        Enter your email to receive <br/> a recovery code
                    </p>
                </div>

                <form onSubmit={onSubmitHandler} className="flex flex-col gap-6">
                    <div className="relative group">
                        <input 
                            onChange={(e) => setEmail(e.target.value)}
                            value={email}
                            type="email" 
                            placeholder="Email Address" 
                            style={inputStyle}
                            className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5"
                            required
                        />
                    </div>

                    <button 
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 rounded-2xl bg-[#FF8C00] text-white font-black text-xs tracking-widest flex items-center justify-center gap-2 hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 active:scale-[0.98] group disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                SENDING...
                            </>
                        ) : (
                            <>
                                SEND OTP
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <Link to="/login" className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:text-slate-600 transition-colors">
                        <ArrowLeft size={14} /> Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
