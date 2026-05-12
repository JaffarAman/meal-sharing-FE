import React, { useState, useEffect, useContext } from "react";
import {
  Inbox, Truck, CheckCircle, Users, ArrowUpRight,
  TrendingUp, AlertCircle, Loader2, RefreshCw
} from "lucide-react";
import { Link } from "react-router-dom";
import ManagerModal from "../components/ManagerModal";
import { SocketContext } from "../../../context/SocketContext";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";
import { toast } from "react-hot-toast";

const badgeStyles = {
  green: { background: "#ecfdf5", color: "#16a34a" },
  orange: { background: "#fff3e0", color: "#FF8C00" },
  gray: { background: "#e3e9ed", color: "#575c5f" },
};

const MetricCard = ({ icon: Icon, label, value, badge, badgeColor }) => (
  <div
    className="p-6 rounded-xl flex flex-col gap-2 group cursor-default transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-orange-500/5"
    style={{ background: "rgba(255,255,255,0.65)", backdropFilter: "blur(30px)", WebkitBackdropFilter: "blur(30px)", border: "1.5px solid rgba(255,255,255,0.75)", boxShadow: "0 8px 32px 0 rgba(255,140,0,0.06)" }}
  >
    <div className="flex justify-between items-start">
      <div className="p-2.5 rounded-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-[#FF8C00] group-hover:text-white" style={{ background: "rgba(255,140,0,0.1)", color: "#FF8C00" }}>
        <Icon size={20} />
      </div>
      <span className="text-[10px] uppercase font-black px-2 py-1 rounded-md tracking-widest" style={badgeStyles[badgeColor]}>{badge}</span>
    </div>
    <p className="text-sm font-bold mt-4" style={{ color: "#575c5f" }}>{label}</p>
    <h3 className="text-3xl font-black tracking-tight text-slate-900">{value}</h3>
  </div>
);

const ManagerDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInvyModal, setShowInvyModal] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const { socket } = useContext(SocketContext);
  const { backendUrl } = useContext(AppContext);

  // ── Fetch real data ─────────────────────────────────────────────────────────
  const fetchData = async () => {
    setLoading(true);
    try {
      const [reqRes, riderRes] = await Promise.all([
        axios.get(`${backendUrl}/api/request`),
        axios.get(`${backendUrl}/api/auth/users?role=foodRider`),
      ]);
      if (reqRes.data.success) setRequests(reqRes.data.data);
      if (riderRes.data.success) setRiders(riderRes.data.users);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [backendUrl]);

  // ── Real-time new request ────────────────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    const handleNewRequest = (request) => {
      console.log("MANAGER DASHBOARD: Received new donation request via socket:", request);
      setRequests(prev => [request, ...prev]);
      toast.success(`New donation request from ${request.requestBy?.name || "Donor"}!`, {
        icon: '🥡',
        duration: 5000,
        style: {
          borderRadius: '12px',
          background: '#0f172a',
          color: '#fff',
          fontFamily: 'Outfit, sans-serif',
          fontWeight: 'bold',
          fontSize: '12px'
        }
      });
    };

    console.log("MANAGER DASHBOARD: Setting up socket listener for new_donation_request");
    socket.on("new_donation_request", handleNewRequest);

    return () => {
      socket.off("new_donation_request", handleNewRequest);
    };
  }, [socket]);

  // ── Derived metrics ──────────────────────────────────────────────────────────
  const pendingCount = requests.filter(r => r.status === "pending").length;
  const acceptedCount = requests.filter(r => r.status === "accepted").length;
  const availableRiders = riders.filter(r => r.status === "available" || !r.status).length;
  const recentPending = requests.filter(r => r.status === "pending").slice(0, 3);

  const dashboardMetrics = [
    { icon: Inbox, label: "New Requests", value: pendingCount.toString(), badge: `${pendingCount} Urgent`, badgeColor: "orange" },
    { icon: Truck, label: "Active Pickups", value: acceptedCount.toString(), badge: "In Progress", badgeColor: "green" },
    { icon: CheckCircle, label: "Total Requests", value: requests.length.toString(), badge: "All Time", badgeColor: "gray" },
    { icon: Users, label: "Fleet Riders", value: riders.length.toString(), badge: `${availableRiders} Ready`, badgeColor: "gray" },
  ];

  const handleOptimize = () => {
    setIsOptimizing(true);
    setTimeout(() => { setIsOptimizing(false); setShowInvyModal(false); }, 2000);
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <main className="p-4 lg:p-10 flex flex-col gap-10 min-h-screen">

      {/* Inventory Modal */}
      <ManagerModal
        isOpen={showInvyModal}
        onClose={() => setShowInvyModal(false)}
        title="Stock Intelligence"
        icon={TrendingUp}
        type="warning"
        footer={
          <>
            <button onClick={() => setShowInvyModal(false)} className="px-6 py-2 rounded-lg bg-white border border-gray-100 text-slate-400 font-black uppercase text-[10px] tracking-widest">Postpone</button>
            <button onClick={handleOptimize} disabled={isOptimizing} className="px-6 py-2 rounded-lg bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest hover:bg-slate-800 disabled:opacity-50 flex items-center gap-2">
              {isOptimizing ? "Recalculating..." : "Optimize Distribution"}
            </button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 rounded-xl bg-orange-50 border border-orange-100">
            <div className="flex items-center gap-3 text-orange-600">
              <AlertCircle size={20} />
              <span className="text-[10px] font-black uppercase tracking-widest">Capacity Alert</span>
            </div>
            <span className="text-orange-600 font-black text-lg">{requests.length} Requests</span>
          </div>
          <p className="text-slate-500 font-medium text-sm">You have {pendingCount} pending requests awaiting action.</p>
          {isOptimizing && (
            <div className="py-4 flex flex-col items-center gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-full border-2 border-slate-900 border-t-transparent animate-spin"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Synchronizing...</p>
            </div>
          )}
        </div>
      </ManagerModal>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Branch <span className="text-[#FF8C00]">Overview</span>
          </h1>
          <p className="text-slate-500 font-bold mt-1 uppercase text-[10px] tracking-[0.2em]">Live Donation Dashboard</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchData} className="p-2.5 rounded-xl bg-white border border-gray-100 text-slate-400 hover:text-[#FF8C00] hover:shadow-sm transition-all" title="Refresh">
            <RefreshCw size={16} />
          </button>
          <div className="flex items-center gap-4 bg-white p-2 rounded-xl border border-gray-100 shadow-sm px-4 py-3">
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-[#FF8C00]">
              <TrendingUp size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Live</p>
              <p className="text-sm font-black text-slate-900 leading-none">{acceptedCount} ACCEPTED</p>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-[#FF8C00]" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {dashboardMetrics.map((m) => <MetricCard key={m.label} {...m} />)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">


            {/* Pending Queue */}
            <div className="lg:col-span-2 p-8 rounded-xl bg-white border border-gray-100 shadow-2xl shadow-slate-200/40">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Incoming Queue</h3>
                <Link to="/manager/requests" className="text-[10px] font-black uppercase tracking-widest text-[#FF8C00] flex items-center gap-2 hover:gap-3 transition-all">
                  Full Queue <ArrowUpRight size={16} />
                </Link>
              </div>

              <div className="flex flex-col gap-4">
                {recentPending.length > 0 ? recentPending.map((req) => {
                  const foodName = req.foods?.[0]?.name || "Donation";
                  const donorName = req.requestBy?.name || "Donor";
                  const imageUrl = req.foods?.[0]?.images?.[0]?.url;

                  return (
                    <div key={req._id} className="flex flex-col md:flex-row md:items-center justify-between p-5 rounded-xl bg-[#f3f7fa] border border-gray-50 hover:bg-white hover:border-orange-100 hover:shadow-lg transition-all duration-300 group gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-lg flex items-center justify-center text-[#FF8C00] font-black shadow-sm group-hover:scale-105 transition-transform flex-shrink-0 overflow-hidden bg-white">
                          {imageUrl
                            ? <img src={imageUrl} alt={foodName} className="w-full h-full object-cover" />
                            : <Truck size={22} />
                          }
                        </div>
                        <div>
                          <p className="font-black text-slate-900 text-base leading-tight">{foodName}</p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                            {donorName} • {req.canUserDeliver ? "Self Drop-off" : "Pickup Needed"}
                          </p>
                        </div>
                      </div>
                      <Link to="/manager/requests" className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all text-center">
                        Review
                      </Link>
                    </div>
                  );
                }) : (
                  <div className="p-10 text-center text-slate-400 font-bold uppercase text-xs tracking-widest bg-slate-50 border border-dashed border-gray-200 rounded-xl">
                    No pending requests 🎉
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="flex flex-col gap-8">
              <div className="p-8 rounded-xl bg-slate-900 text-white flex flex-col justify-between overflow-hidden relative group min-h-[300px]">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-500/20 blur-3xl rounded-full"></div>
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500 mb-6">
                    <AlertCircle size={20} />
                  </div>
                  <h3 className="text-xl font-black mb-4 leading-tight">Branch Status</h3>
                  <p className="text-slate-400 text-xs leading-relaxed mb-6 font-medium">
                    {pendingCount > 0
                      ? `You have ${pendingCount} pending request${pendingCount > 1 ? "s" : ""} requiring attention.`
                      : "All caught up! No pending requests."}
                  </p>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mb-8 overflow-hidden">
                    <div className="bg-orange-500 h-full transition-all duration-1000" style={{ width: `${Math.min(100, (pendingCount / Math.max(requests.length, 1)) * 100)}%` }} />
                  </div>
                  <button onClick={() => setShowInvyModal(true)} className="w-full py-3 rounded-lg bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 active:scale-95">
                    View Analytics
                  </button>
                </div>
              </div>

              {/* Riders */}
              <div className="p-6 rounded-xl bg-white border border-gray-100 shadow-xl shadow-slate-200/40">
                <h4 className="text-base font-black text-slate-900 mb-6 flex items-center gap-2">
                  <Truck size={18} className="text-[#FF8C00]" /> Fleet Status
                </h4>
                <div className="space-y-3">
                  {riders.slice(0, 5).map((rider) => (
                    <div key={rider._id} className="flex justify-between items-center bg-[#f3f7fa] p-3 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        <span className="text-xs font-bold text-slate-700">{rider.name}</span>
                      </div>
                      <span className="text-[9px] font-black uppercase text-slate-400">
                        {rider.vehicle ? `${rider.vehicle.type || ""} ${rider.vehicle.number || ""}`.trim() : "Rider"}
                      </span>
                    </div>
                  ))}
                  {riders.length === 0 && (
                    <p className="text-[10px] text-slate-400 text-center py-2">No riders available</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
};

export default ManagerDashboard;