import React, { useState, useEffect, useContext } from "react";
import {
  Inbox, MapPin, Clock, User, ArrowLeft, Filter, Search,
  CheckCircle2, XCircle, ShieldCheck, AlertCircle,
  Trash2, MoreHorizontal, Loader2, RefreshCw, Package
} from "lucide-react";
import { Link } from "react-router-dom";
import ManagerModal from "../components/ManagerModal";
import { SocketContext } from "../../../context/SocketContext";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";
import { toast } from "react-hot-toast";

const STATUS_STYLES = {
  pending: "bg-slate-100 text-slate-500 border-slate-200",
  accepted: "bg-green-50 text-green-600 border-green-100",
  rejected: "bg-red-50 text-red-600 border-red-100",
  delivered: "bg-blue-50 text-blue-600 border-blue-100",
};

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" });
};

const ManageRequests = () => {
  const [filter, setFilter] = useState("All");
  const [requests, setRequests] = useState([]);
  const [riders, setRiders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState(null);

  // Modal state
  const [modalMode, setModalMode] = useState(null); // 'accept' | 'reject' | 'delete'
  const [selectedReq, setSelectedReq] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [selectedRiderId, setSelectedRiderId] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const { socket } = useContext(SocketContext);
  const { backendUrl, userData } = useContext(AppContext);

  // ── Fetch data from API ──────────────────────────────────────────────────────
  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${backendUrl}/api/request`, { withCredentials: true });
      if (data.success) setRequests(data.data);
    } catch (err) {
      console.error("Failed to fetch requests:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRiders = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/auth/users?role=foodRider`, { withCredentials: true });
      if (data.success) setRiders(data.users);
    } catch (err) {
      console.error("Failed to fetch riders:", err);
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchRiders();
  }, [backendUrl]);

  // ── Real-time socket: new incoming requests ───────────────────────────────
  useEffect(() => {
    if (!socket) {
      console.log("MANAGE REQUESTS: No socket instance");
      return;
    }

    const handleNewRequest = (request) => {
      console.log("MANAGE REQUESTS: 🥡 Received new_donation_request via socket:", request);
      setRequests(prev => [request, ...prev]);
    };

    const handleAcceptSuccess = (updatedReq) => {
      console.log("MANAGE REQUESTS: Success! Request accepted:", updatedReq);
      setRequests(prev => prev.map(r => r._id === updatedReq._id ? updatedReq : r));
      toast.success("Request accepted and assigned!");
      setActionLoading(false);
    };

    const handleError = (err) => {
      console.error("MANAGE REQUESTS: Socket error:", err);
      toast.error(err || "Something went wrong");
      setActionLoading(false);
      fetchRequests(); // Re-fetch to sync state on error
    };

    socket.on("new_donation_request", handleNewRequest);
    socket.on("donation_accepted_success", handleAcceptSuccess);
    socket.on("donation_rejected_success", (updatedReq) => {
      console.log("MANAGE REQUESTS: Success! Request rejected:", updatedReq);
      setRequests(prev => prev.map(r => r._id === updatedReq._id ? { ...r, status: "rejected" } : r));
      toast.success("Request declined.");
      setActionLoading(false);
    });
    socket.on("error", handleError);
    
    return () => {
      socket.off("new_donation_request", handleNewRequest);
      socket.off("donation_accepted_success", handleAcceptSuccess);
      socket.off("error", handleError);
    };
  }, [socket, userData]);

  // ── Accept ───────────────────────────────────────────────────────────────────
  const handleAcceptConfirm = () => {
    if (!selectedReq) return;

    const needsRider = !selectedReq.canUserDeliver;
    if (needsRider && !selectedRiderId) {
      alert("Please select a delivery rider.");
      return;
    }

    setActionLoading(true);
    if (socket) {
      socket.emit("accept_donation", {
        requestId: selectedReq._id,
        deliveryRiderId: selectedRiderId || null
      });
    }

    setModalMode(null);
    setSelectedReq(null);
    setSelectedRiderId("");
    // We don't setActionLoading(false) here because we wait for socket response
  };

  // ── Reject ───────────────────────────────────────────────────────────────────
  const handleRejectConfirm = () => {
    if (!selectedReq) return;
    if (!rejectReason.trim()) {
      alert("Please provide a rejection reason.");
      return;
    }

    setActionLoading(true);
    if (socket) {
      socket.emit("reject_request", {
        requestId: selectedReq._id,
        reason: rejectReason
      });
    }

    setModalMode(null);
    setSelectedReq(null);
    // We don't setActionLoading(false) here because we wait for socket response
  };

  // ── Mark as Delivered ─────────────────────────────────────────────────────────
  const handleCompleteDelivery = async (requestId) => {
    try {
      setActionLoading(true);
      const { data } = await axios.post(`${backendUrl}/api/request/update-status`, {
        requestId,
        status: 'delivered'
      }, { withCredentials: true });
      
      if (data.success) {
        toast.success(`Delivery marked as complete!`);
        fetchRequests(); // refresh the list
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error(error.response?.data?.message || "Failed to complete delivery");
    } finally {
      setActionLoading(false);
    }
  };

  // ── Filter ────────────────────────────────────────────────────────────────────
  const filtered = requests.filter(r => {
    const matchFilter = filter === "All" || r.status === filter.toLowerCase();
    const foodName = r.foods?.[0]?.name || "";
    const donorName = r.requestBy?.name || "";
    const matchSearch = foodName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r._id?.toString() || "").includes(searchTerm);
    return matchFilter && matchSearch;
  });

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <main className="p-4 lg:p-10 flex flex-col gap-8 min-h-screen" onClick={() => setActiveMenu(null)}>

      {/* Accept Modal */}
      <ManagerModal
        isOpen={modalMode === "accept"}
        onClose={() => { setModalMode(null); setSelectedReq(null); setSelectedRiderId(""); }}
        title="Authorize Donation"
        type="success"
        icon={ShieldCheck}
        footer={
          <>
            <button onClick={() => { setModalMode(null); setSelectedReq(null); }} className="px-6 py-2 rounded-lg bg-white border border-gray-100 text-slate-400 hover:text-slate-600">Cancel</button>
            <button onClick={handleAcceptConfirm} disabled={actionLoading} className="px-6 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 disabled:opacity-50 flex items-center gap-2">
              {actionLoading && <Loader2 size={14} className="animate-spin" />}
              Accept & Assign
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-slate-500 font-medium text-sm leading-relaxed">
            Accepting donation of <span className="font-black text-slate-900">{selectedReq?.foods?.[0]?.name}</span> from {selectedReq?.requestBy?.name || "donor"}.
          </p>

          {!selectedReq?.canUserDeliver && (
            <div className="p-4 rounded-xl bg-green-50 border border-green-100 space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-green-500 mt-0.5" />
                <div>
                  <p className="text-[10px] font-black text-green-700 uppercase tracking-widest">Rider Required</p>
                  <p className="text-green-600 text-xs font-semibold">Assign an available rider for pickup.</p>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-green-700 tracking-widest pl-1">Select Rider</label>
                <select
                  className="w-full px-4 py-2 rounded-lg border border-green-200 bg-white outline-none font-bold text-xs text-slate-700 appearance-none cursor-pointer"
                  value={selectedRiderId}
                  onChange={(e) => setSelectedRiderId(e.target.value)}
                >
                  <option value="">Select a rider...</option>
                  {riders.map(r => {
                    const vehicleLabel = r.vehicle
                      ? `${r.vehicle.type || ""} ${r.vehicle.number || ""}`.trim()
                      : "";
                    return (
                      <option key={r._id} value={r._id}>
                        {r.name}{vehicleLabel ? ` (${vehicleLabel})` : ""}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          )}

          {selectedReq?.canUserDeliver && (
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-3">
              <CheckCircle2 size={18} className="text-blue-500 mt-0.5" />
              <p className="text-blue-600 text-xs font-semibold">Donor will deliver this themselves. No rider needed.</p>
            </div>
          )}
        </div>
      </ManagerModal>

      {/* Reject Modal */}
      <ManagerModal
        isOpen={modalMode === "reject"}
        onClose={() => { setModalMode(null); setSelectedReq(null); setRejectReason(""); }}
        title="Decline Donation"
        type="danger"
        icon={AlertCircle}
        footer={
          <>
            <button onClick={() => { setModalMode(null); setSelectedReq(null); setRejectReason(""); }} className="px-6 py-2 rounded-lg bg-white border border-gray-100 text-slate-400 hover:text-slate-600">Cancel</button>
            <button onClick={handleRejectConfirm} disabled={actionLoading} className="px-6 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 shadow-xl shadow-red-500/20 disabled:opacity-50 flex items-center gap-2">
              {actionLoading && <Loader2 size={14} className="animate-spin" />}
              Confirm Rejection
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-slate-500 font-medium text-sm">Please provide a reason visible to the donor.</p>
          <textarea
            className="w-full p-4 rounded-xl border border-gray-100 bg-[#f3f7fa] outline-none focus:border-red-500/20 font-bold text-slate-700 h-32 resize-none"
            placeholder="e.g. Branch at full capacity..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </div>
      </ManagerModal>

      {/* Header */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/manager" className="p-2.5 rounded-lg bg-white border border-gray-100 text-slate-400 hover:text-[#FF8C00] transition-colors">
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Manage <span className="text-[#FF8C00]">Requests</span></h1>
              <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Live Donation Queue</p>
            </div>
          </div>
          <button onClick={fetchRequests} className="p-2.5 rounded-lg bg-white border border-gray-100 text-slate-400 hover:text-[#FF8C00] hover:shadow-sm transition-all" title="Refresh">
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex p-1 bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
            {["All", "pending", "accepted", "rejected"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === tab ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"}`}
              >
                {tab === "All" ? "All" : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <div className="relative group flex-1 md:max-w-xs">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF8C00] transition-colors" size={16} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search requests..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-gray-100 focus:border-orange-500/30 outline-none font-bold text-sm text-slate-600 transition-all shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Request List */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-2xl shadow-slate-200/40 overflow-visible">
        <div className="flex flex-col">
          {loading ? (
            <div className="p-16 flex flex-col items-center justify-center gap-4">
              <Loader2 size={32} className="animate-spin text-[#FF8C00]" />
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.1em]">Loading requests...</p>
            </div>
          ) : filtered.length > 0 ? filtered.map((req, index) => {
            const foodName = req.foods?.[0]?.name || "Donation";
            const donorName = req.requestBy?.name || "Unknown Donor";
            const imageUrl = req.foods?.[0]?.images?.[0]?.url;
            const isPending = req.status === "pending";

            return (
              <div
                key={req._id}
                className={`p-6 flex items-center gap-6 group transition-all duration-300 ${index !== filtered.length - 1 ? "border-b border-gray-100" : ""} hover:bg-slate-50/50`}
              >
                {/* Image / Icon */}
                <div className="w-12 h-12 rounded-lg bg-[#f3f7fa] flex items-center justify-center flex-shrink-0 overflow-hidden group-hover:bg-white border-2 border-transparent group-hover:border-orange-50 transition-all duration-500">
                  {imageUrl
                    ? <img src={imageUrl} alt={foodName} className="w-full h-full object-cover" />
                    : <Inbox size={22} className="text-[#FF8C00]" />
                  }
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-black text-[#FF8C00] uppercase tracking-wider bg-orange-50 px-2 py-0.5 rounded-md font-mono">
                        {req._id.slice(-8).toUpperCase()}
                      </span>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border ${STATUS_STYLES[req.status] || STATUS_STYLES.pending}`}>
                        {req.status}
                      </span>
                      {req.canUserDeliver && (
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md border bg-blue-50 text-blue-600 border-blue-100">Self Drop-off</span>
                      )}
                    </div>
                    <h3 className="text-base font-black text-slate-900 group-hover:text-[#FF8C00] transition-colors">{foodName}</h3>
                  </div>

                  <div className="flex items-center gap-x-6">
                    <div className="flex items-center gap-2 text-slate-400 font-bold text-[9px] uppercase tracking-wide">
                      <User size={12} className="text-slate-300" /> {donorName}
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 font-bold text-[9px] uppercase tracking-wide">
                      <Clock size={12} className="text-slate-300" /> {formatDate(req.willReadyAt)}
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 font-bold text-[9px] uppercase tracking-wide">
                      <Package size={12} className="text-slate-300" /> {req.foods?.[0]?.personCanEat || "?"} people
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 min-w-[140px] justify-end">
                  {isPending ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { setSelectedReq(req); setModalMode("accept"); }}
                        className="px-5 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-all active:scale-95 text-[9px] font-black uppercase tracking-widest flex items-center gap-2 whitespace-nowrap"
                      >
                        <CheckCircle2 size={14} /> Accept
                      </button>
                      <button
                        onClick={() => { setSelectedReq(req); setModalMode("reject"); }}
                        className="p-2.5 rounded-lg bg-white border border-gray-200 text-slate-400 hover:text-red-500 hover:border-red-100 hover:bg-red-50/30 transition-all"
                      >
                        <XCircle size={14} />
                      </button>
                    </div>
                  ) : req.status === "accepted" ? (
                    <button
                      onClick={() => handleCompleteDelivery(req._id)}
                      disabled={actionLoading}
                      className="px-5 py-2 rounded-lg bg-[#FF8C00] text-white hover:bg-orange-600 transition-all active:scale-95 text-[9px] font-black uppercase tracking-widest flex items-center gap-2 whitespace-nowrap shadow-md shadow-orange-500/20 disabled:opacity-50"
                    >
                      <CheckCircle2 size={14} /> Complete Delivery
                    </button>
                  ) : (
                    <span className={`p-2 px-3 rounded-lg border text-[9px] font-black uppercase tracking-widest flex items-center gap-2 ${req.status === "delivered" ? "border-blue-100 bg-blue-50 text-blue-500" : "border-red-100 bg-red-50 text-red-500"}`}>
                      {req.status === "delivered" ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                      {req.status}
                    </span>
                  )}
                </div>
              </div>
            );
          }) : (
            <div className="p-16 flex flex-col items-center justify-center gap-4 text-center">
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-200 border border-dashed border-gray-100">
                <Filter size={28} />
              </div>
              <div>
                <p className="text-slate-900 font-black text-lg">Empty Queue</p>
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.1em]">No requests match your filter</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default ManageRequests;
