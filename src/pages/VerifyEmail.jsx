import React, { useContext, useEffect, useRef, useState } from 'react';
import { ArrowRight, Mail, Loader2 } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { showAlert } from '../utils/AlertModal';
import { useLocation, useNavigate } from 'react-router-dom';

const VerifyEmail = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { backendUrl, setIsLoggedin, getAuthState } = useContext(AppContext);
    
    // Get email from navigation state
    const email = location.state?.email;
    const [loading, setLoading] = useState(false);
    const inputRefs = useRef([]);

    const handleInput = (e, index) => {
        if (e.target.value.length > 0 && index < 5) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    const handlePaste = (e) => {
        const paste = e.clipboardData.getData('text');
        const pasteArray = paste.split('');
        pasteArray.forEach((char, index) => {
            if (inputRefs.current[index]) {
                inputRefs.current[index].value = char;
            }
        });
    };

    const onSubmitHandler = async (e) => {
        try {
            e.preventDefault();
            setLoading(true);
            const otpArray = inputRefs.current.map(e => e.value);
            const otp = otpArray.join('');

            const { data } = await axios.post(backendUrl + '/api/auth/verify-email', { email, otp });

            if (data.success) {
                // Verification successful
                await getAuthState();
                setIsLoggedin(true);
                showAlert("Email verified successfully!", "success");
                
                // Redirection
                const userRole = data.user.role;
                if (userRole === "admin") navigate("/admin");
                else if (userRole === "manager") navigate("/manager");
                else if (userRole === "rider") navigate("/rider");
                else navigate("/donater");
            } else {
                showAlert(data.message, "error");
            }
        } catch (error) {
            showAlert(error.response?.data?.message || error.message, "error");
        } finally {
            setLoading(false);
        }
    }

    // Redirect if no email in state (prevents direct access without intent)
    useEffect(() => {
        if (!email) {
            // Optional: redirect to login if no email context
            // navigate('/login');
        }
    }, [email, navigate]);

    return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#f3f7fa]" style={{ fontFamily: "Outfit, sans-serif" }}>
            {/* Background blobs */}
            <div className="fixed top-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-100/40 blur-[120px] rounded-full z-0 pointer-events-none"></div>
            <div className="fixed bottom-[-5%] left-[-5%] w-[30%] h-[30%] bg-orange-100/30 blur-[100px] rounded-full z-0 pointer-events-none"></div>

            <div 
                className="w-full max-w-md relative z-10 p-8 rounded-[1.5rem] shadow-2xl"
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
                    <h1 className="text-2xl font-black text-slate-900">Verify Email</h1>
                    <p className="text-slate-500 font-bold text-[10px] mt-2 text-center px-4 uppercase tracking-widest leading-loose">
                        We've sent a 6-digit code to <br/> <span className="text-[#FF8C00]">{email || 'your email'}</span>
                    </p>
                </div>

                <form onSubmit={onSubmitHandler} className="flex flex-col gap-8">
                    <div className="flex justify-between gap-2" onPaste={handlePaste}>
                        {Array(6).fill(0).map((_, index) => (
                            <input 
                                key={index} 
                                type="text" 
                                maxLength='1' 
                                required
                                className="w-12 h-14 text-center text-xl font-bold rounded-xl border-2 border-slate-200 bg-white focus:border-[#FF8C00] focus:outline-none transition-all shadow-sm"
                                ref={e => inputRefs.current[index] = e}
                                onInput={(e) => handleInput(e, index)}
                                onKeyDown={(e) => handleKeyDown(e, index)}
                            />
                        ))}
                    </div>

                    <button 
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 rounded-2xl bg-[#FF8C00] text-white font-black text-xs tracking-widest flex items-center justify-center gap-2 hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 active:scale-[0.98] group disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                VERIFYING...
                            </>
                        ) : (
                            <>
                                VERIFY & CONTINUE
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        Didn't receive the code? 
                        <button className="text-[#FF8C00] font-black hover:underline ml-2">
                            Resend
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
