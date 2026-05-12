import { Salad, Heart, Clock, Award, ArrowUpRight, Plus, ChevronRight, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { SocketContext } from "../../../context/SocketContext";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";

const metrics = [
  {
    icon: Salad,
    label: "Food Saved (KG)",
    value: "142.5",
    badge: "+12%",
    badgeColor: "green",
  },
  {
    icon: Heart,
    label: "Lives Impacted",
    value: "450+",
    badge: "Hero",
    badgeColor: "orange",
  },
  {
    icon: Clock,
    label: "Active Requests",
    value: "3",
    badge: "Pending",
    badgeColor: "gray",
  },
  {
    icon: Award,
    label: "Donor Points",
    value: "1,250",
    badge: "Level 4",
    badgeColor: "orange",
  },
];

const badgeStyles = {
  green: { background: "#ecfdf5", color: "#16a34a" },
  orange: { background: "#fff3e0", color: "#FF8C00" },
  gray: { background: "#e3e9ed", color: "#575c5f" },
};

const MetricCard = ({ icon: Icon, label, value, badge, badgeColor }) => (
  <div
    className="p-6 rounded-2xl flex flex-col gap-2 group cursor-default transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-orange-500/5 shadow-sm"
    style={{
      background: "rgba(255,255,255,0.65)",
      backdropFilter: "blur(30px)",
      WebkitBackdropFilter: "blur(30px)",
      border: "1.5px solid rgba(255,255,255,0.75)",
      boxShadow: "0 8px 32px 0 rgba(255,140,0,0.06)",
    }}
  >
    <div className="flex justify-between items-start">
      <div
        className="p-2.5 rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:bg-[#FF8C00] group-hover:text-white"
        style={{ background: "rgba(255,140,0,0.1)", color: "#FF8C00" }}
      >
        <Icon size={20} fill="currentColor" />
      </div>
      <span
        className="text-[10px] uppercase font-black px-2 py-1 rounded-lg tracking-widest"
        style={badgeStyles[badgeColor]}
      >
        {badge}
      </span>
    </div>
    <p className="text-sm font-bold mt-4" style={{ color: "#575c5f" }}>
      {label}
    </p>
    <h3 className="text-3xl font-black tracking-tight text-slate-900">{value}</h3>
  </div>
);

const DonaterDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useContext(SocketContext);
  const { backendUrl } = useContext(AppContext);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${backendUrl}/api/request?view=history`);
      if (data.success) setRequests(data.data);
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [backendUrl]);

  useEffect(() => {
    if (!socket) return;

    const handleUpdate = (updated) => {
      setRequests(prev => prev.map(r => r._id === updated._id ? { ...r, ...updated } : r));
    };

    const handleNew = (req) => {
      setRequests(prev => [req, ...prev]);
    };

    socket.on("request_sent", handleNew);
    socket.on("request_accepted", handleUpdate);
    socket.on("request_rejected", handleUpdate);
    socket.on("branch_changed", handleUpdate);

    return () => {
      socket.off("request_sent", handleNew);
      socket.off("request_accepted", handleUpdate);
      socket.off("request_rejected", handleUpdate);
      socket.off("branch_changed", handleUpdate);
    };
  }, [socket]);

  const activeRequests = requests.filter(r => r.status === "pending" || r.status === "accepted").length;
  const completedRequests = requests.filter(r => r.status === "delivered" || r.status === "completed").length;

  const metrics = [
    {
      icon: Salad,
      label: "Food Saved (KG)",
      value: (completedRequests * 2.5).toFixed(1),
      badge: "+12%",
      badgeColor: "green",
    },
    {
      icon: Heart,
      label: "Lives Impacted",
      value: (completedRequests * 5).toString(),
      badge: "Hero",
      badgeColor: "orange",
    },
    {
      icon: Clock,
      label: "Active Requests",
      value: activeRequests.toString(),
      badge: activeRequests > 0 ? "Live" : "Empty",
      badgeColor: activeRequests > 0 ? "orange" : "gray",
    },
    {
      icon: Award,
      label: "Donor Points",
      value: (completedRequests * 100 + 250).toLocaleString(),
      badge: "Level 4",
      badgeColor: "orange",
    },
  ];

  const recentDonations = requests.slice(0, 3).map(r => ({
    title: r.foods?.[0]?.name || "Donation",
    branch: r.requestTo?.name || "Pending",
    time: new Date(r.createdAt).toLocaleDateString(),
    status: r.status.charAt(0).toUpperCase() + r.status.slice(1),
    color: r.status === "accepted" ? "text-green-500 bg-green-50" :
      r.status === "pending" ? "text-blue-500 bg-blue-50" :
        r.status === "rejected" ? "text-red-500 bg-red-50" : "text-slate-500 bg-slate-50"
  }));

  return (
    <main className="p-4 lg:p-10 flex flex-col gap-10 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Welcome back, <span className="text-[#FF8C00]">Donor!</span>
          </h1>
          <p className="text-slate-500 font-bold mt-1 uppercase text-xs tracking-[0.2em]">
            Your contributions are making a real impact today.
          </p>
        </div>
        <Link
          to="/donater/request"
          className="flex items-center gap-3 px-8 py-4 rounded-xl bg-[#FF8C00] text-white font-black uppercase text-xs tracking-widest transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-orange-500/20 group"
        >
          <Plus size={18} className="transition-transform group-hover:rotate-90" />
          <span>New Donation</span>
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-white/50 animate-pulse border border-white" />
          ))
        ) : (
          metrics.map((m) => (
            <MetricCard key={m.label} {...m} />
          ))
        )}
      </div>

      {/* Quick Actions / Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Area */}
        <div className="lg:col-span-2 p-8 md:p-10 rounded-2xl bg-white border border-gray-100 shadow-2xl shadow-slate-200/40">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Recent Activity</h3>
            <Link to="/donater/history" className="text-xs font-black uppercase tracking-widest text-[#FF8C00] flex items-center gap-2 hover:gap-3 transition-all">
              View All History <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="flex flex-col gap-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-10 gap-3">
                <Loader2 className="animate-spin text-[#FF8C00]" />
                <p className="text-[10px] font-black uppercase text-slate-400">Syncing activity...</p>
              </div>
            ) : recentDonations.length > 0 ? recentDonations.map((item, idx) => (
              <Link
                to="/donater/history"
                key={idx}
                className="flex items-center justify-between p-5 rounded-2xl bg-[#f3f7fa] border border-gray-50 hover:bg-white hover:border-orange-100 hover:shadow-xl hover:shadow-orange-500/5 transition-all duration-300 group"
              >
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center text-[#FF8C00] font-black shadow-sm group-hover:scale-110 transition-transform">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-black text-slate-900 text-base">{item.title}</p>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">Branch: {item.branch} • {item.time}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl font-bold ${item.color}`}>
                    {item.status}
                  </span>
                  <ChevronRight size={18} className="text-slate-300 group-hover:text-[#FF8C00] group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            )) : (
              <div className="p-10 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                <p className="text-xs font-bold text-slate-400 uppercase">No recent activity found</p>
              </div>
            )}
          </div>
        </div>

        {/* Tip Box */}
        <div className="p-10 rounded-2xl bg-slate-900 text-white flex flex-col justify-between overflow-hidden relative group">
          {/* Decorative Circle */}
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-orange-500/10 blur-3xl rounded-full transition-all group-hover:bg-orange-500/20"></div>

          <div className="relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500 mb-6">
              <Award size={24} />
            </div>
            <h3 className="text-2xl font-black mb-4 leading-tight">Pro-Tip for Donors</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-8 font-medium">
              Ensure food is packed in leak-proof containers to help our riders deliver it safely and twice as fast.
            </p>
            <button className="w-full py-4 rounded-xl bg-orange-500 text-white text-xs font-black uppercase tracking-widest hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 active:scale-95">
              Read Safety Guide
            </button>
          </div>
          <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-orange-500/20 blur-[80px] rounded-full transition-all group-hover:bg-orange-500/30"></div>
        </div>
      </div>
    </main>
  );
};

export default DonaterDashboard;