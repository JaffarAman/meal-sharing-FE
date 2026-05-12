import React, { useContext, useRef, useState } from 'react';
import { ArrowRight, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { showAlert } from '../utils/AlertModal';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import axios from 'axios';

const ResetPassword = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { backendUrl } = useContext(AppContext);
    
    // Get email from navigation state
    const email = location.state?.email;

    const inputRefs = useRef([]);
    const [newPassword, setNewPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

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

            const { data } = await axios.post(backendUrl + '/api/auth/reset-password', { email, otp, password: newPassword });

            if (data.success) {
                showAlert("Password reset successfully!", "success");
                navigate('/login');
            } else {
                showAlert(data.message, "error");
            }
        } catch (error) {
            showAlert(error.response?.data?.message || error.message, "error");
        } finally {
            setLoading(false);
        }
    }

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
                        <Lock className="text-[#FF8C00]" size={32} />
                    </div>
                    <h1 className="text-2xl font-black text-slate-900">Reset Password</h1>
                    <p className="text-slate-500 font-bold text-[10px] mt-2 text-center px-4 uppercase tracking-widest leading-loose">
                        Enter the code sent to <br/> <span className="text-[#FF8C00]">{email || 'your email'}</span> and your new password
                    </p>
                </div>

                <form onSubmit={onSubmitHandler} className="flex flex-col gap-6">
                    <div className="flex justify-between gap-2" onPaste={handlePaste}>
                        {Array(6).fill(0).map((_, index) => (
                            <input 
                                key={index} 
                                type="text" 
                                maxLength='1' 
                                required
                                className="w-full h-14 text-center text-xl font-bold rounded-xl border-2 border-slate-200 bg-white focus:border-[#FF8C00] focus:outline-none transition-all shadow-sm"
                                ref={e => inputRefs.current[index] = e}
                                onInput={(e) => handleInput(e, index)}
                                onKeyDown={(e) => handleKeyDown(e, index)}
                            />
                        ))}
                    </div>

                    <div className="relative group">
                        <input 
                            onChange={(e) => setNewPassword(e.target.value)}
                            value={newPassword}
                            type={showPassword ? "text" : "password"} 
                            placeholder="New Password" 
                            style={{ ...inputStyle, paddingRight: "3rem" }}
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

                    <button 
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 rounded-2xl bg-[#FF8C00] text-white font-black text-xs tracking-widest flex items-center justify-center gap-2 hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 active:scale-[0.98] group disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                RESETTING...
                            </>
                        ) : (
                            <>
                                RESET PASSWORD
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;
