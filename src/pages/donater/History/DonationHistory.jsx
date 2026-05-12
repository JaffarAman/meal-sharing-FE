import React, { useState, useMemo, useEffect, useContext } from "react";
import { SocketContext } from "../../../context/SocketContext";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";
import { toast } from "react-hot-toast";
import {
  Search,
  Filter,
  MoreVertical,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Package,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  RefreshCw,
  Navigation,
  Truck
} from "lucide-react";
import LiveTracker from "../../../components/LiveTracker";

const STATUS_MAP = {
  pending: { label: "Pending", color: "blue" },
  accepted: { label: "Accepted", color: "green" },
  rejected: { label: "Rejected", color: "red" },
  cancelled: { label: "Cancelled", color: "orange" },
};

const statusStyles = {
  orange: { background: "rgba(255,140,0,0.1)", color: "#FF8C00" },
  green: { background: "rgba(34,197,94,0.1)", color: "#16a34a" },
  red: { background: "rgba(239,68,68,0.1)", color: "#dc2626" },
  blue: { background: "rgba(59,130,246,0.1)", color: "#2563eb" },
};

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-PK", {
    day: "numeric", month: "long", year: "numeric"
  });
};

const DonationHistory = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [liveLocations, setLiveLocations] = useState({});
  const itemsPerPage = 8;

  const { socket } = useContext(SocketContext);
  const { backendUrl } = useContext(AppContext);

  // ── Fetch from API ─────────────────────────────────────────────────────────
  const fetchDonations = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`${backendUrl}/api/request?view=history`);
      if (data.success) setDonations(data.data);
    } catch (err) {
      setError("Failed to load donation history.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDonations(); }, [backendUrl]);

  // ── Real-time socket updates ────────────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    const updateStatus = (updated) => {
      setDonations(prev =>
        prev.map(d => d._id === updated._id ? { ...d, ...updated } : d)
      );

      const status = updated.status;
      if (status === "accepted") {
        toast.success(`Your donation for ${updated.foods?.[0]?.name} was ACCEPTED!`, {
          duration: 6000,
          icon: '✅',
          style: { borderRadius: '12px', background: '#16a34a', color: '#fff', fontWeight: 'bold' }
        });
      } else if (status === "rejected") {
        toast.error(`Your donation for ${updated.foods?.[0]?.name} was declined.`, {
          duration: 6000,
          icon: '❌',
          style: { borderRadius: '12px', background: '#dc2626', color: '#fff', fontWeight: 'bold' }
        });
      }
    };

    // New request submitted (for consistency — shows immediately)
    const onRequestSent = (req) => {
      setDonations(prev => [req, ...prev]);
    };

    const onRiderLocationChanged = (data) => {
      const { requestId, location } = data;
      setLiveLocations(prev => ({
        ...prev,
        [requestId]: [location.latitude, location.longitude]
      }));
    };

    socket.on("request_sent", onRequestSent);
    socket.on("request_accepted", updateStatus);
    socket.on("request_rejected", updateStatus);
    socket.on("request_cancelled", updateStatus);
    socket.on("branch_changed", updateStatus);
    socket.on("rider_location_changed", onRiderLocationChanged);

    return () => {
      socket.off("request_sent", onRequestSent);
      socket.off("request_accepted", updateStatus);
      socket.off("request_rejected", updateStatus);
      socket.off("request_cancelled", updateStatus);
      socket.off("branch_changed", updateStatus);
      socket.off("rider_location_changed", onRiderLocationChanged);
    };
  }, [socket]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleCancelRequest = (requestId) => {
    if (!socket) {
      alert("Live connection lost. Please try again.");
      return;
    }

    // Optistic update
    setDonations(prev => prev.map(d => d._id === requestId ? { ...d, status: "cancelled" } : d));

    socket.emit("cancel_request", { requestId });
    setActiveDropdown(null);
  };

  // ── Filtering & Pagination ─────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return donations.filter(item => {
      const foodName = item.foods?.[0]?.name || "";
      const branchName = item.requestTo?.name || "";
      const matchSearch = foodName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item._id?.toString().toLowerCase() || "").includes(searchTerm.toLowerCase());
      const matchStatus =
        statusFilter === "All" ||
        (STATUS_MAP[item.status]?.label || item.status) === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [searchTerm, statusFilter, donations]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <main className="p-4 lg:p-8 flex flex-col gap-8 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Donation History</h1>
          <p className="text-slate-500 font-medium mt-1">Track your previous food contributions in real-time.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDonations}
            className="p-2.5 rounded-xl bg-white border border-gray-100 text-slate-400 hover:text-[#FF8C00] hover:shadow-sm transition-all"
            title="Refresh"
          >
            <RefreshCw size={16} />
          </button>

          <div className="relative group">
            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${searchTerm ? "text-[#FF8C00]" : "text-slate-400"}`} size={18} />
            <input
              type="text"
              placeholder="Search by ID or food..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
              className="pl-11 pr-10 py-3 rounded-xl border border-gray-100 bg-white text-sm focus:outline-none focus:border-[#FF8C00] transition-all w-64 shadow-sm font-medium"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm("")} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-slate-100 text-slate-400">
                <X size={14} />
              </button>
            )}
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="appearance-none pl-10 pr-8 py-3 rounded-xl bg-white border border-gray-100 text-sm font-bold text-slate-600 focus:outline-none focus:border-[#FF8C00] shadow-sm cursor-pointer transition-all"
            >
              <option value="All">All Status</option>
              <option value="Accepted">Accepted</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
            <Filter size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Tracking Modal */}
      {showTrackModal && selectedDonation && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowTrackModal(false)} />
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-orange-50 text-[#FF8C00]">
                  <Navigation size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900">Rider Live Tracking</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                     {selectedDonation && liveLocations[selectedDonation._id] ? "Live GPS Connected" : "Simulated Real-time GPS"}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowTrackModal(false)} className="p-2 rounded-full hover:bg-slate-100 text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="h-[400px] relative">
              <LiveTracker
                branchLocation={selectedDonation.requestTo?.location}
                donorLocation={selectedDonation.location}
                status={selectedDonation.status}
                realRiderPos={selectedDonation ? liveLocations[selectedDonation._id] : null}
              />

              <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/90 backdrop-blur rounded-2xl border border-white shadow-xl z-[1000]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                      <Truck size={20} className="text-slate-600" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-900">{selectedDonation.deliveryRider?.name || "Rider Assigned"}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">On the way to your location</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-[#FF8C00]">ETA 12 MIN</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Traffic: Normal</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 flex justify-end">
              <button onClick={() => setShowTrackModal(false)} className="px-8 py-3 rounded-xl bg-slate-900 text-white font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all active:scale-95">
                Close Tracker
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedDonation && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowDetailsModal(false)} />
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 md:p-8 animate-in zoom-in-95 duration-200">
            <button onClick={() => setShowDetailsModal(false)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors">
              <X size={20} />
            </button>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-[#FF8C00]">
                <Package size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 leading-tight">Donation Details</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{selectedDonation._id}</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Status</p>
                  <p className="text-sm font-bold text-slate-700 capitalize">{selectedDonation.status}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Ready Time</p>
                  <p className="text-sm font-bold text-slate-700">{formatDate(selectedDonation.willReadyAt)}</p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#f3f7fa] border border-gray-100">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Food Items</p>
                <div className="space-y-3">
                  {selectedDonation.foods?.map((food, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl shadow-sm">
                      <span className="font-bold text-slate-800 text-sm">{food.name}</span>
                      <span className="text-xs font-bold text-[#FF8C00]">{food.personCanEat} people • {food.weigth}kg</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Assigned Branch</p>
                <p className="text-sm font-bold text-slate-700">{selectedDonation.requestTo?.name || "Pending Assignment"}</p>
                <p className="text-xs font-medium text-slate-500 mt-1">{selectedDonation.requestTo?.address || "—"}</p>
              </div>
            </div>

            <div className="mt-8">
              <button onClick={() => setShowDetailsModal(false)} className="w-full py-3.5 rounded-xl bg-slate-900 text-white font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 active:scale-95">
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-2xl overflow-visible" style={{ background: "rgba(255,255,255,0.7)", backdropFilter: "blur(30px)", WebkitBackdropFilter: "blur(30px)", border: "2px solid rgba(255,255,255,0.8)", boxShadow: "0 10px 40px -10px rgba(0,0,0,0.04)" }}>
        <div className="overflow-visible min-h-[300px]">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-100/50 bg-slate-50/50">
                {["#ID", "Food Details", "Branch", "Ready At", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-6 py-5 text-[11px] font-black uppercase tracking-[0.15em] text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100/30">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 size={32} className="animate-spin text-[#FF8C00]" />
                      <p className="text-sm font-bold text-slate-400">Loading your history...</p>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center">
                    <p className="text-sm font-bold text-red-400">{error}</p>
                    <button onClick={fetchDonations} className="mt-3 text-xs font-black text-[#FF8C00] underline uppercase">Retry</button>
                  </td>
                </tr>
              ) : paginated.length > 0 ? paginated.map((item) => {
                const statusInfo = STATUS_MAP[item.status] || { label: item.status, color: "blue" };
                const foodName = item.foods?.[0]?.name || "Unknown";
                const qty = item.foods?.[0]?.personCanEat ? `~${item.foods[0].personCanEat} people` : "";
                const imageUrl = item.foods?.[0]?.images?.[0]?.url;
                const branch = item.requestTo?.name || "Finding branch...";

                return (
                  <tr key={item._id} className="group transition-all hover:bg-white">
                    <td className="px-6 py-5">
                      <span className="text-[10px] font-black text-slate-400 group-hover:text-[#FF8C00] transition-colors font-mono">
                        {item._id?.toString().slice(-8).toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center shadow-sm overflow-hidden flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                          {imageUrl
                            ? <img src={imageUrl} alt={foodName} className="w-full h-full object-cover" />
                            : <Package size={20} className="text-[#FF8C00]" />
                          }
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-800 tracking-tight">{foodName}</p>
                          {qty && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{qty}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-xs font-bold text-slate-600">{branch}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-xs font-semibold text-slate-500">{formatDate(item.willReadyAt)}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-[0.1em]" style={statusStyles[statusInfo.color]}>
                        {statusInfo.label}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right relative">
                      <div className="flex justify-end gap-1">
                        <div className="relative">
                          <button
                            onClick={(e) => { e.stopPropagation(); setActiveDropdown(activeDropdown === item._id ? null : item._id); }}
                            className={`p-2.5 rounded-xl transition-all ${activeDropdown === item._id ? "bg-slate-900 text-white shadow-lg relative z-50" : "hover:bg-slate-50 text-slate-400"}`}
                          >
                            <MoreVertical size={16} />
                          </button>
                          {activeDropdown === item._id && (
                            <>
                              <div className="fixed inset-0 z-[9998]" onClick={() => setActiveDropdown(null)} />
                              <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-2xl border border-slate-100 p-2 z-[9999] animate-in fade-in zoom-in duration-200">
                                <button
                                  onClick={() => { setSelectedDonation(item); setShowDetailsModal(true); setActiveDropdown(null); }}
                                  className="flex items-center gap-3 w-full px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-[#FF8C00] rounded-xl transition-all"
                                >
                                  <Eye size={14} /> View Details
                                </button>
                                <div className="h-px bg-slate-50 my-1 mx-2"></div>
                                {item.status === "pending" && (
                                  <button
                                    onClick={() => handleCancelRequest(item._id)}
                                    className="flex items-center gap-3 w-full px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                  >
                                    <Trash2 size={14} /> Cancel
                                  </button>
                                )}
                                {(item.status === "accepted" || item.status === "in_transit") && (
                                  <button
                                    onClick={() => { setSelectedDonation(item); setShowTrackModal(true); setActiveDropdown(null); }}
                                    className="flex items-center gap-3 w-full px-4 py-2.5 text-xs font-bold text-[#FF8C00] hover:bg-orange-50 rounded-xl transition-all"
                                  >
                                    <Navigation size={14} /> Track Rider
                                  </button>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300">
                        <Search size={32} />
                      </div>
                      <p className="text-sm font-bold text-slate-400 italic">No donations found.</p>
                      <button onClick={() => { setSearchTerm(""); setStatusFilter("All"); }} className="text-xs font-black text-[#FF8C00] underline uppercase tracking-widest mt-1 hover:text-orange-600">
                        Reset Filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-6 border-t border-gray-100/50 flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40">
          <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">
            Showing {paginated.length} of {filtered.length} records
          </p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-100 text-[11px] font-black uppercase tracking-widest transition-all ${page === 1 ? "opacity-30 cursor-not-allowed" : "bg-white hover:text-[#FF8C00] hover:shadow-sm active:scale-95"}`}>
              <ChevronLeft size={16} /> Previous
            </button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages || totalPages === 0} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${page === totalPages || totalPages === 0 ? "bg-slate-100 text-slate-400 opacity-30 cursor-not-allowed" : "bg-slate-900 text-white shadow-xl shadow-slate-900/10 hover:shadow-2xl active:scale-95"}`}>
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default DonationHistory;
