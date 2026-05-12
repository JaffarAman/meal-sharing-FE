import React, { useState, useContext } from "react";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { 
  User, Mail, Phone, Calendar, Shield, Lock, 
  Eye, EyeOff, Save, Loader2, Camera, MapPin, 
  CheckCircle2, AlertCircle, Trash2 
} from "lucide-react";
import toast from "react-hot-toast";

const InputField = ({ icon: Icon, label, type = "text", placeholder, value, onChange, readOnly }) => (
  <div className="flex flex-col gap-2">
    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">{label}</label>
    <div className="relative group">
      <div className={`absolute left-4 top-1/2 -translate-y-1/2 ${readOnly ? 'text-slate-300' : 'text-slate-400 group-focus-within:text-[#FF8C00]'} transition-colors`}>
        <Icon size={18} />
      </div>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`w-full pl-12 pr-4 py-3.5 border border-slate-200 rounded-2xl text-sm focus:outline-none transition-all placeholder:text-slate-300 font-medium ${
          readOnly 
            ? 'bg-slate-50/50 text-slate-400 cursor-not-allowed border-dashed' 
            : 'bg-white focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-50/50 shadow-sm hover:border-slate-300'
        }`}
      />
    </div>
  </div>
);

const UserProfile = () => {
  const { backendUrl, userData, getAuthState } = useContext(AppContext);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [name, setName] = useState(userData?.name || "");
  const [phone, setPhone] = useState(userData?.phone || "");

  // Password states
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleUpdateProfile = async () => {
    if (!name.trim()) return toast.error("Name is required");
    
    try {
      setLoading(true);
      const { data } = await axios.post(`${backendUrl}/api/auth/update-profile`, {
        name,
        phone,
      });
      if (data.success) {
        toast.success("Profile updated successfully!");
        await getAuthState();
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword) return toast.error("Current password is required");
    if (newPassword.length < 8) return toast.error("New password must be at least 8 characters");
    if (newPassword !== confirmPassword) {
      return toast.error("Passwords do not match!");
    }
    
    try {
      setLoading(true);
      const { data } = await axios.post(`${backendUrl}/api/auth/change-password`, {
        oldPassword,
        newPassword
      });
      if (data.success) {
        toast.success("Password changed successfully!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'admin': return 'System Administrator';
      case 'branch': return 'Branch Manager';
      case 'donor': return 'Generous Donor';
      case 'foodRider': return 'Logistics Partner';
      default: return role;
    }
  };

  const initials = userData?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || "US";

  return (
    <div className="p-4 lg:p-10 max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
             <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-[#FF8C00] uppercase tracking-tighter">Account Settings</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">User Profile</h1>
          <p className="text-slate-500 mt-1 font-medium">Customize your preferences and secure your account.</p>
        </div>
        <div className="flex items-center gap-3">
           <button 
            onClick={handleUpdateProfile}
            disabled={loading}
            className="flex items-center gap-2 px-8 py-3.5 bg-[#FF8C00] text-white rounded-2xl font-bold hover:bg-orange-600 transition-all active:scale-95 shadow-xl shadow-orange-500/25 disabled:opacity-70 group"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} className="group-hover:rotate-12 transition-transform" />}
            Save Changes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Sidebar: Profile Summary */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden relative group">
            {/* Decorative Background */}
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-orange-400 via-[#FF8C00] to-orange-600" />
            
            <div className="relative px-8 pt-12 pb-10 text-center">
              {/* Avatar with Ring */}
              <div className="relative inline-block">
                <div className="w-36 h-36 rounded-full bg-white p-1.5 shadow-2xl relative z-10 mx-auto">
                  <div className="w-full h-full rounded-full bg-gradient-to-tr from-orange-50 to-white flex items-center justify-center text-[#FF8C00] text-5xl font-black border border-orange-100">
                    {initials}
                  </div>
                </div>
                <button className="absolute bottom-2 right-2 z-20 w-10 h-10 bg-slate-900 text-white rounded-full flex items-center justify-center border-4 border-white hover:bg-orange-500 transition-colors shadow-lg">
                  <Camera size={16} />
                </button>
              </div>

              <h2 className="mt-6 text-2xl font-black text-slate-900 tracking-tight">{userData?.name || "User"}</h2>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#FF8C00] text-[11px] font-bold uppercase tracking-widest mt-2 border border-orange-100">
                 <Shield size={10} />
                 {getRoleDisplayName(userData?.role)}
              </div>

              <div className="mt-8 space-y-3">
                 <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-white transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500">
                       <Mail size={16} />
                    </div>
                    <div className="text-left">
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Email Address</p>
                       <p className="text-xs font-semibold text-slate-700 truncate max-w-[160px]">{userData?.email}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-white transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500">
                       <Phone size={16} />
                    </div>
                    <div className="text-left">
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Contact Number</p>
                       <p className="text-xs font-semibold text-slate-700">{userData?.phone || "Not set"}</p>
                    </div>
                 </div>
              </div>

              <div className="mt-8 pt-8 border-t border-slate-100 flex items-center justify-center gap-6">
                 <div className="text-center">
                    <p className="text-xl font-black text-slate-900">12</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Donations</p>
                 </div>
                 <div className="w-px h-8 bg-slate-100" />
                 <div className="text-center">
                    <p className="text-xl font-black text-slate-900">4.9</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rating</p>
                 </div>
              </div>
            </div>
          </div>

          {/* Account Status Card */}
          <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-slate-900/20">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                <Shield size={120} className="rotate-12" />
             </div>
             <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                   <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">Account Security</span>
                </div>
                <h3 className="text-xl font-bold mb-2">Verified Identity</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Your profile is fully verified. You have full access to all platform features and premium dashboard analytics.
                </p>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                   <CheckCircle2 size={16} className="text-emerald-400" />
                   Two-Factor Enabled
                </div>
             </div>
          </div>
        </div>

        {/* Right Content: Forms */}
        <div className="lg:col-span-8 space-y-10">
          {/* General Information Card */}
          <div className="bg-white p-8 lg:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/30">
            <div className="flex items-center justify-between mb-8">
               <h3 className="text-xl font-black text-slate-900 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-[#FF8C00]">
                  <User size={20} />
                </div>
                Basic Information
              </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <InputField icon={User} label="Display Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
              <InputField icon={Mail} label="Email (Primary)" type="email" value={userData?.email || ""} readOnly={true} />
              <InputField icon={Phone} label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 234 567 890" />
              
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Account Visibility</label>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                         <CheckCircle2 size={16} />
                      </div>
                      <div>
                         <p className="text-sm font-bold text-slate-700">Verified Profile</p>
                         <p className="text-[10px] text-slate-400 font-medium">Visible to all branches</p>
                      </div>
                   </div>
                   <div className="w-12 h-6 bg-[#FF8C00] rounded-full relative p-1 cursor-pointer">
                      <div className="w-4 h-4 bg-white rounded-full ml-auto" />
                   </div>
                </div>
              </div>
            </div>
          </div>

          {/* Security Card */}
          <div className="bg-white p-8 lg:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/30">
            <div className="flex items-center justify-between mb-8">
               <h3 className="text-xl font-black text-slate-900 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white">
                  <Lock size={20} />
                </div>
                Security & Password
              </h3>
            </div>

            <div className="space-y-8">
              <div className="relative">
                <InputField 
                  icon={Lock} 
                  label="Current Password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Verify your current identity" 
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
                <button 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-[44px] text-slate-300 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="relative">
                  <InputField 
                    icon={Lock} 
                    label="New Password" 
                    type={showNewPassword ? "text" : "password"} 
                    placeholder="Create strong password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button 
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-4 top-[44px] text-slate-300 hover:text-slate-600 transition-colors"
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <InputField 
                  icon={Shield} 
                  label="Confirm New Password" 
                  type="password" 
                  placeholder="Repeat new password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl border border-slate-100">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-amber-500 shadow-sm">
                       <AlertCircle size={24} />
                    </div>
                    <div>
                       <h4 className="text-sm font-bold text-slate-900">Password Recommendations</h4>
                       <p className="text-[11px] text-slate-500 font-medium">Use at least 8 characters, numbers, and symbols.</p>
                    </div>
                 </div>
                 <button 
                  onClick={handleChangePassword}
                  disabled={loading}
                  className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-black transition-all active:scale-95 shadow-lg shadow-slate-900/10 disabled:opacity-70"
                 >
                    {loading ? "Updating..." : "Update Password"}
                 </button>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-red-50/50 p-8 lg:p-10 rounded-[2.5rem] border border-red-100 shadow-xl shadow-red-200/10 group overflow-hidden relative">
             <Trash2 size={100} className="absolute -right-4 -bottom-4 text-red-100 opacity-50 group-hover:rotate-12 transition-transform duration-500" />
             <div className="relative z-10">
                <h3 className="text-xl font-black text-red-900 mb-2">Danger Zone</h3>
                <p className="text-sm text-red-700/70 font-medium mb-6 max-w-lg">
                   Once you delete your account, there is no going back. Please be certain before proceeding with this action.
                </p>
                <button className="px-6 py-3 bg-white text-red-600 border border-red-200 rounded-xl font-bold text-xs hover:bg-red-600 hover:text-white transition-all active:scale-95 shadow-sm shadow-red-100">
                   Deactivate Account
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
