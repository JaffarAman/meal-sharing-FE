import React, { useState, useContext } from "react";
import axios from "axios";
import { AppContext } from "../../../context/AppContext";
import { User, Mail, Phone, Calendar, Shield, Lock, Eye, EyeOff, Save, Truck, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";

const InputField = ({ icon: Icon, label, type = "text", placeholder, value, onChange }) => (
  <div className="flex flex-col gap-2">
    <label className="text-sm font-bold text-slate-700 ml-1">{label}</label>
    <div className="relative group">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF8C00] transition-colors">
        <Icon size={18} />
      </div>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-50 transition-all placeholder:text-slate-300 font-medium"
      />
    </div>
  </div>
);

const RiderProfile = () => {
  const { backendUrl, userData, getAuthState } = useContext(AppContext);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [name, setName] = useState(userData?.name || "");
  const [phone, setPhone] = useState(userData?.phone || "");
  const [vehicleNumber, setVehicleNumber] = useState(userData?.vehicle?.number || "");
  const [vehicleType, setVehicleType] = useState(userData?.vehicle?.type || "bike");

  // Password states
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      const { data } = await axios.post(`${backendUrl}/api/auth/update-profile`, {
        name,
        phone,
        vehicle: {
          number: vehicleNumber,
          type: vehicleType
        }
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

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Account Profile</h1>
          <p className="text-slate-500 mt-1">Manage your professional identity and account security.</p>
        </div>
        <button 
          onClick={handleUpdateProfile}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-[#FF8C00] text-white rounded-2xl font-bold hover:bg-orange-600 transition-all active:scale-95 shadow-lg shadow-orange-500/20 disabled:opacity-70"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-orange-400 to-[#FF8C00]" />
            <div className="relative pt-8">
              <div className="w-32 h-32 rounded-full bg-white border-4 border-white shadow-xl mx-auto overflow-hidden relative group/avatar">
                <div className="w-full h-full bg-orange-100 flex items-center justify-center text-[#FF8C00] text-4xl font-black">
                  {userData?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || "RI"}
                </div>
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">{userData?.name || "Rider"}</h2>
              <p className="text-sm font-semibold text-orange-500 uppercase tracking-wider mt-1">{userData?.role === 'foodRider' ? 'Logistics Partner' : userData?.role}</p>
              <div className="mt-6 flex items-center justify-center gap-2 px-4 py-2 bg-slate-50 rounded-xl text-xs font-bold text-slate-500 border border-slate-100">
                <Calendar size={14} />
                Joined {new Date(userData?.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-3xl p-6 text-white overflow-hidden relative">
            <Shield size={64} className="absolute -right-4 -bottom-4 text-white/5 rotate-12" />
            <h3 className="font-bold flex items-center gap-2 mb-2">
              <Shield size={18} className="text-orange-400" />
              Security Badge
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">Your account is protected by industry-standard encryption and security protocols.</p>
          </div>
        </div>

        {/* Edit Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* General Info */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <User size={20} className="text-[#FF8C00]" />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField icon={User} label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-slate-700 ml-1">Email Address (Read Only)</label>
                <div className="relative group">
                   <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Mail size={18} />
                   </div>
                   <input 
                    type="email" 
                    value={userData?.email} 
                    readOnly 
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-500 cursor-not-allowed"
                   />
                </div>
              </div>
              <InputField icon={Phone} label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
              
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-slate-700 ml-1">Account Status</label>
                <div className={`px-4 py-3 rounded-2xl text-sm font-bold border flex items-center gap-2 ${
                  userData?.isVerified ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-amber-600 border-amber-100"
                }`}>
                  <div className={`w-2 h-2 rounded-full ${userData?.isVerified ? "bg-emerald-500" : "bg-amber-500"}`} />
                  {userData?.isVerified ? "Verified & Active" : "Pending Verification"}
                </div>
              </div>
            </div>

            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 pt-4">
              <Truck size={20} className="text-[#FF8C00]" />
              Vehicle Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <InputField icon={Truck} label="Vehicle Number" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="e.g. ABC-1234" />
               <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Vehicle Type</label>
                  <div className="relative group">
                     <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF8C00] transition-colors">
                        <Truck size={18} />
                     </div>
                     <select 
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-50 transition-all font-medium appearance-none"
                     >
                        <option value="bike">Motorcycle / Bike</option>
                        <option value="suzuki">Suzuki / Pickup</option>
                     </select>
                  </div>
               </div>
            </div>
          </div>

          {/* Password Change */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Lock size={20} className="text-[#FF8C00]" />
              Security & Password
            </h3>
            <div className="space-y-6">
              <div className="relative">
                <InputField 
                  icon={Lock} 
                  label="Current Password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
                <button 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-[42px] text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative">
                  <InputField 
                    icon={Lock} 
                    label="New Password" 
                    type={showNewPassword ? "text" : "password"} 
                    placeholder="Minimal 8 chars" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button 
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-4 top-[42px] text-slate-400 hover:text-slate-600 transition-colors"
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
            </div>

            <div className="flex justify-end">
               <button 
                onClick={handleChangePassword}
                disabled={loading}
                className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-black transition-all active:scale-95 disabled:opacity-70"
               >
                  {loading ? "Updating..." : "Update Password"}
               </button>
            </div>
            
            <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100">
               <p className="text-xs text-[#FF8C00] font-medium leading-relaxed">
                 <strong className="block mb-1">Password Requirements:</strong>
                 • Minimum 8 characters long<br/>
                 • At least one uppercase letter and one number<br/>
                 • Avoid using common words or your personal info
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiderProfile;
