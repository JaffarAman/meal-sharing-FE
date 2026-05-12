import React, { useState, useEffect, useContext } from "react";
import { 
  Soup, 
  Users, 
  Clock, 
  MapPin, 
  Camera, 
  ClipboardCheck, 
  Truck, 
  Store,
  ArrowLeft,
  ChevronRight,
  Info,
  Plus,
  CheckCircle,
  Loader2
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { SocketContext } from "../../../context/SocketContext";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";
import { toast } from "react-hot-toast";
import { showAlert } from "../../../utils/AlertModal";

const DonationForm = () => {
  const navigate = useNavigate();
  const { socket, isConnected } = useContext(SocketContext);
  const { backendUrl } = useContext(AppContext);
  const [deliveryMode, setDeliveryMode] = useState("pickup");
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPendingAcceptance, setIsPendingAcceptance] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [riderInfo, setRiderInfo] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [coords, setCoords] = useState({ latitude: 24.8607, longitude: 67.0011 }); // Default Karachi
  const fileInputRef = React.useRef(null);
  
  const [formData, setFormData] = useState({
    eventType: "Valima",
    foodCategory: "Rice & Biryani",
    quantity: "10-20",
    readyTime: "18:00",
    expiry: "Within 4 hours",
    packaging: "",
    location: ""
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const simulateGps = () => {
    setIsDetectingGps(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCoords({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          handleInputChange("location", `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`);
          setIsDetectingGps(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          // Fallback to simulation
          setTimeout(() => {
            handleInputChange("location", "Phase 6, DHA, Karachi, Pakistan");
            setCoords({ latitude: 24.8607, longitude: 67.0011 });
            setIsDetectingGps(false);
          }, 1000);
        }
      );
    } else {
      setTimeout(() => {
        handleInputChange("location", "Phase 6, DHA, Karachi, Pakistan");
        setCoords({ latitude: 24.8607, longitude: 67.0011 });
        setIsDetectingGps(false);
      }, 1000);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerImageSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!socket) {
      showAlert("Connecting to server... Please try again in a moment.", "info");
      return;
    }

    if (!selectedFile) {
      showAlert("Please upload at least one image.", "error");
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Upload Image
      const formDataUpload = new FormData();
      formDataUpload.append("file", selectedFile);
      const uploadRes = await axios.post(`${backendUrl}/api/upload/single`, formDataUpload);
      
      if (!uploadRes.data.success) {
        throw new Error("Image upload failed");
      }

      const imageData = uploadRes.data.data;

      // 2. Prepare Socket Payload
      const personCanEat = parseInt(formData.quantity.split('-')[0]) || 10;
      const readyTimeParts = formData.readyTime.split(':');
      const willReadyAt = new Date();
      willReadyAt.setHours(parseInt(readyTimeParts[0]), parseInt(readyTimeParts[1]), 0, 0);

      const payload = {
        note: `Event: ${formData.eventType}, Packaging: ${formData.packaging}, Expiry: ${formData.expiry}`,
        canUserDeliver: deliveryMode === "dropoff",
        willReadyAt: willReadyAt.toISOString(),
        location: coords,
        foods: [
          {
            name: formData.foodCategory,
            personCanEat: personCanEat,
            weigth: personCanEat * 0.5, // Rough estimate
            images: [imageData]
          }
        ]
      };

      // 3. Emit Socket Event
      console.log("DONATION FORM: Emitting donation_request with payload:", payload);
      toast.loading("Submitting your donation...", { id: "submit-donation" });
      socket.emit("donation_request", payload);

    } catch (error) {
      console.error("Submission error:", error);
      toast.error(error.message || "Failed to submit donation", { id: "submit-donation" });
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!socket) return;

    const handleRequestSent = (data) => {
      console.log("DONATION FORM: Request sent confirmation received!", data);
      setIsSubmitting(false);
      setIsPendingAcceptance(true);
      toast.success("Request sent to branch, waiting for acceptance...", { id: "submit-donation" });
    };

    const handleRequestAccepted = (data) => {
        console.log("DONATION FORM: Request accepted by branch!", data);
        setIsPendingAcceptance(false);
        setIsSuccess(true);
        if(data.deliveryRider) {
           setRiderInfo(data.deliveryRider);
        }
        toast.success("Branch accepted your donation!");
        setTimeout(() => {
          navigate("/donater/history");
        }, 5000);
    };

    const handleSocketError = (msg) => {
      toast.error(`Error: ${msg}`, { id: "submit-donation" });
      setIsSubmitting(false);
      setIsPendingAcceptance(false);
    };

    socket.on("request_sent", handleRequestSent);
    socket.on("request_accepted", handleRequestAccepted);
    socket.on("error", handleSocketError);

    return () => {
      socket.off("request_sent", handleRequestSent);
      socket.off("request_accepted", handleRequestAccepted);
      socket.off("error", handleSocketError);
    };
  }, [socket, navigate]);

  const inputStyle = {
    background: "#f8fafc",
    border: "1.5px solid #e2e8f0",
    borderRadius: "0.75rem",
    padding: "0.875rem 1.125rem",
    fontSize: "0.875rem",
    width: "100%",
    outline: "none",
    transition: "all 0.2s ease",
    fontFamily: "Outfit, sans-serif"
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.75rem",
    fontWeight: "800",
    color: "#64748b",
    marginBottom: "0.625rem",
    textTransform: "uppercase",
    letterSpacing: "0.05em"
  };

  const sectionHeaderStyle = {
    display: "flex",
    gap: "0.75rem",
    fontSize: "1.25rem",
    fontWeight: "900",
    color: "#0f172a",
    marginBottom: "1.5rem",
    fontFamily: "Outfit, sans-serif"
  };

  if (isPendingAcceptance) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-[#f3f7fa]">
        <div className="max-w-md w-full p-12 rounded-xl bg-white shadow-2xl shadow-orange-500/10 text-center animate-in zoom-in duration-500 flex flex-col items-center">
            {/* Radar/Pulse Animation */}
            <div className="relative w-32 h-32 flex items-center justify-center mb-8">
                <div className="absolute inset-0 bg-orange-400 rounded-full animate-ping opacity-75"></div>
                <div className="absolute inset-2 bg-orange-300 rounded-full animate-ping opacity-50" style={{ animationDelay: '0.2s' }}></div>
                <div className="relative z-10 w-16 h-16 rounded-full bg-[#FF8C00] text-white flex items-center justify-center shadow-lg">
                   <Loader2 size={32} className="animate-spin" />
                </div>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Finding Nearest Branch...</h2>
            <p className="text-slate-500 font-medium leading-relaxed mb-6">
                Your donation request has been routed to the nearest branch. Please wait while they accept it. This usually takes a few moments.
            </p>
        </div>
      </main>
    );
  }

  if (isSuccess) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-[#f3f7fa]">
        <div className="max-w-md w-full p-12 rounded-xl bg-white shadow-2xl shadow-orange-500/10 text-center animate-in zoom-in duration-500">
           <div className="w-24 h-24 rounded-xl bg-green-50 text-green-500 flex items-center justify-center mx-auto mb-8 shadow-inner">
              <CheckCircle size={48} />
           </div>
           <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Donation Accepted!</h2>
           <p className="text-slate-500 font-medium leading-relaxed mb-6">
             The branch has accepted your donation. 
             {deliveryMode === 'dropoff' ? " Please drop it off at the branch." : " A rider is being assigned to pick it up shortly."}
           </p>
           
           {riderInfo && (
             <div className="p-4 bg-orange-50 rounded-xl border border-orange-100 mb-8 text-left flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-200 rounded-full flex items-center justify-center text-orange-600 font-bold shrink-0">
                    {riderInfo.name ? riderInfo.name.charAt(0).toUpperCase() : 'R'}
                </div>
                <div>
                    <p className="text-sm font-black text-slate-800">Rider Assigned: {riderInfo.name || "N/A"}</p>
                    <p className="text-xs text-slate-500 font-medium">Contact: {riderInfo.phone || "N/A"}</p>
                </div>
             </div>
           )}

           <Link 
             to="/donater/history" 
             className="inline-flex items-center gap-2 text-[#FF8C00] font-black uppercase tracking-widest text-xs hover:gap-4 transition-all"
           >
             Go to history <ChevronRight size={16} />
           </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="p-4 lg:p-10 max-w-5xl mx-auto min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-5">
          <Link to="/donater" className="p-3 rounded-xl bg-white border border-gray-100 text-slate-400 hover:text-[#FF8C00] transition-all hover:shadow-md active:scale-95">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Create Donation</h1>
            <p className="text-sm font-semibold text-slate-400">Join our mission to eliminate food waste.</p>
          </div>
        </div>
      </div>

      <div 
        className="max-w-4xl mx-auto rounded-2xl bg-white border border-gray-100 shadow-2xl shadow-slate-200/40 overflow-hidden"
      >
        {/* Form Content Container */}
        <div className="p-8 md:p-14 flex flex-col gap-14">
          
          {/* Group 1: Food Details */}
          <section>
            <div style={{...sectionHeaderStyle, alignItems: "center"}}>
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#FF8C00] flex items-center justify-center shadow-sm">
                <Soup size={22} />
              </div>
              <span>Food Details</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
              <div>
                <label style={labelStyle}>Event Type</label>
                <select 
                  style={inputStyle} 
                  value={formData.eventType}
                  onChange={(e) => handleInputChange("eventType", e.target.value)}
                  className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5 cursor-pointer appearance-none"
                >
                  <option>Valima</option>
                  <option>Wedding Party</option>
                  <option>Birthday</option>
                  <option>Corporate Event</option>
                  <option>Home Surplus</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Food Category</label>
                <select 
                  style={inputStyle}
                  value={formData.foodCategory}
                  onChange={(e) => handleInputChange("foodCategory", e.target.value)}
                  className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5 cursor-pointer appearance-none"
                >
                  <option>Rice & Biryani</option>
                  <option>Curry & Gravy</option>
                  <option>Roti / Naan</option>
                  <option>Desserts</option>
                  <option>Drinks / Juices</option>
                  <option>Packed Food</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label style={labelStyle}>Quantity Estimation</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                  {[
                    { val: "5-10", sub: "People" },
                    { val: "10-20", sub: "People" },
                    { val: "20-50", sub: "People" },
                    { val: "50+", sub: "People" }
                  ].map((item) => (
                    <button 
                      key={item.val} 
                      type="button"
                      onClick={() => handleInputChange("quantity", item.val)}
                      className={`p-6 rounded-xl border transition-all duration-300 transform hover:-translate-y-1 ${formData.quantity === item.val ? 'border-[#FF8C00] bg-orange-50/50 text-[#FF8C00] shadow-xl shadow-orange-500/10' : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                    >
                      <p className="text-2xl font-black">{item.val}</p>
                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] opacity-60">{item.sub}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Divider */}
          <div className="h-px bg-slate-100 w-full opacity-50"></div>

          {/* Group 2: Timing & Freshness */}
          <section>
            <div style={{...sectionHeaderStyle, alignItems: "center"}}>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center shadow-sm">
                <Clock size={22} />
              </div>
              <span>Timing & Freshness</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
              <div>
                <label style={labelStyle}>Food Ready Time</label>
                <input 
                  type="time" 
                  style={inputStyle} 
                  value={formData.readyTime}
                  onChange={(e) => handleInputChange("readyTime", e.target.value)}
                  className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5" 
                />
              </div>
              <div>
                <label style={labelStyle}>Estimated Expiry</label>
                <select 
                  style={inputStyle}
                  value={formData.expiry}
                  onChange={(e) => handleInputChange("expiry", e.target.value)}
                  className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5 cursor-pointer appearance-none"
                >
                  <option>Within 2 hours</option>
                  <option>Within 4 hours</option>
                  <option>Within 6 hours</option>
                  <option>24 hours (Packed)</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label style={labelStyle}>Packaging Status</label>
                <textarea 
                  placeholder="Is it in jars, boxes, or open platters?" 
                  style={{...inputStyle, minHeight: '120px', resize: 'none'}}
                  value={formData.packaging}
                  onChange={(e) => handleInputChange("packaging", e.target.value)}
                  className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5"
                ></textarea>
              </div>
            </div>
          </section>

          {/* Divider */}
          <div className="h-px bg-slate-100 w-full opacity-50"></div>

          {/* Group 3: Location & Delivery */}
          <section>
            <div style={{...sectionHeaderStyle, alignItems: "center"}}>
              <div className="w-10 h-10 rounded-xl bg-green-50 text-green-500 flex items-center justify-center shadow-sm">
                <MapPin size={22} />
              </div>
              <span>Location & Delivery</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-6 mt-8">
                <div className="flex p-2 bg-slate-100 rounded-xl w-fit border border-slate-200/50">
                  <button 
                    type="button"
                    onClick={() => setDeliveryMode("pickup")}
                    className={`flex items-center gap-3 px-10 py-3.5 rounded-lg text-sm font-black transition-all duration-300 ${deliveryMode === 'pickup' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    <Truck size={20} /> Pickup Required
                  </button>
                  <button 
                    type="button"
                    onClick={() => setDeliveryMode("dropoff")}
                    className={`flex items-center gap-3 px-10 py-3.5 rounded-lg text-sm font-black transition-all duration-300 ${deliveryMode === 'dropoff' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    <Store size={20} /> Self Drop-off
                  </button>
                </div>

                <div className="relative group">
                  <label style={labelStyle}>Pickup Address</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Enter your full street address" 
                      style={{...inputStyle, paddingRight: '140px'}} 
                      value={formData.location}
                      onChange={(e) => handleInputChange("location", e.target.value)}
                      className="focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-500/5"
                    />
                    <button 
                      type="button"
                      onClick={simulateGps}
                      disabled={isDetectingGps}
                      className="absolute right-2.5 top-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-[10px] font-black tracking-widest uppercase hover:bg-slate-700 transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
                    >
                      {isDetectingGps ? <Loader2 size={14} className="animate-spin" /> : null}
                      {isDetectingGps ? "DETECTING..." : "DETECT GPS"}
                    </button>
                  </div>
                </div>
            </div>
          </section>

          {/* Divider */}
          <div className="h-px bg-slate-100 w-full opacity-50"></div>

          {/* Group 4: Media & Finalization */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Photo Upload */}
              <div className="flex flex-col gap-5">
                <div style={{...sectionHeaderStyle, alignItems: "center", marginBottom: '0.5rem'}}>
                  <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-500 flex items-center justify-center shadow-sm">
                    <Camera size={22} />
                  </div>
                  <span>Photos</span>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageChange} 
                  className="hidden" 
                  accept="image/*"
                />
                <div 
                  onClick={triggerImageSelect}
                  className="relative group border-3 border-dashed border-slate-100 rounded-2xl min-h-[160px] flex flex-col items-center justify-center text-center cursor-pointer hover:border-orange-300 hover:bg-orange-50/40 transition-all duration-700 overflow-hidden"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover animate-in fade-in duration-500" />
                  ) : (
                    <>
                      <div className="w-16 h-16 rounded-[1.75rem] bg-slate-50 flex items-center justify-center text-slate-300 mb-5 group-hover:scale-110 group-hover:bg-white group-hover:shadow-xl transition-all duration-500">
                        <Plus size={36} />
                      </div>
                      <p className="text-base font-black text-slate-600">Add Image</p>
                      <p className="text-[11px] text-slate-400 mt-2 font-bold uppercase tracking-[0.15em]">Click to upload preview</p>
                    </>
                  )}
                </div>
              </div>

              {/* Final Step */}
              <div className="flex flex-col gap-8 justify-end">
                  <div className="p-10 rounded-2xl bg-slate-900 text-white shadow-3xl shadow-slate-900/40 relative overflow-hidden group">
                    {/* Background Glow */}
                    <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-orange-500/10 blur-[100px] rounded-full group-hover:bg-orange-500/20 transition-all duration-1000"></div>
                    
                    <div className="flex items-center gap-5 mb-8">
                      <div className="p-4 bg-white/10 rounded-2xl text-[#FF8C00] shadow-inner">
                        <ClipboardCheck size={28} />
                      </div>
                      <h4 className="text-3xl font-black tracking-tight">Ready?</h4>
                    </div>
                    
                    <p className="text-slate-400 text-sm leading-relaxed mb-10 font-bold opacity-80">
                      By submitting, you confirm the hygiene and quality standards of the food being donated.
                    </p>
                    
                    <button 
                      type="button"
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="w-full py-6 rounded-xl bg-[#FF8C00] text-white font-black text-sm uppercase tracking-widest flex items-center justify-center gap-4 hover:bg-orange-600 transition-all duration-500 shadow-2xl shadow-orange-500/40 active:scale-[0.96] disabled:opacity-70 group"
                    >
                      {isSubmitting ? <Loader2 size={24} className="animate-spin" /> : "SUBMIT DONATION"}
                      {!isSubmitting && <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-5 px-8 py-5 rounded-xl bg-blue-50/50 border border-blue-100/50">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Info size={22} />
                    </div>
                    <p className="text-[11px] text-slate-600 leading-snug font-black uppercase tracking-tight">
                      A team member will reach out within 15 minutes of submission.
                    </p>
                  </div>
              </div>
          </section>

        </div>
      </div>
    </main>
  );
};

export default DonationForm;

