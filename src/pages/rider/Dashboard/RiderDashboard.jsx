import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { AppContext } from "../../../context/AppContext";
import { SocketContext } from "../../../context/SocketContext";
import {
  Bike,
  CheckCircle,
  Clock,
  MapPin,
  TrendingUp,
  ChevronRight,
  TrendingDown,
  XCircle,
  PackageSearch,
  X,
  AlertCircle,
  Loader2
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const StatCard = ({ icon: Icon, label, value, trend }) => (
  <div className="bg-white p-7 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
    <div className="flex justify-between items-start mb-6">
      <div className="p-4 rounded-2xl bg-orange-50 text-[#FF8C00]">
        <Icon size={24} />
      </div>
      {trend !== undefined && (
        <span className={`flex items-center px-2 py-1 rounded-lg text-xs font-bold ${trend > 0 ? 'bg-emerald-50 text-emerald-600' : trend < 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-500'}`}>
          {trend > 0 ? <TrendingUp size={14} className="mr-1" /> : trend < 0 ? <TrendingDown size={14} className="mr-1" /> : null}
          {trend === 0 ? "Stable" : `${Math.abs(trend)}%`}
        </span>
      )}
    </div>
    <h3 className="text-slate-400 text-sm font-bold uppercase tracking-tight">{label}</h3>
    <p className="text-3xl font-black text-slate-900 mt-2">{value}</p>
  </div>
);

const RiderDashboard = () => {
  const { backendUrl, userData, getAuthState } = useContext(AppContext);
  const { socket } = useContext(SocketContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAvailable, setIsAvailable] = useState(userData?.status === 'available');
  const [showStatusModal, setShowStatusModal] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${backendUrl}/api/request`);
      if (data.success && data.data) {
        setTasks(data.data);
      }
    } catch (error) {
      console.error("Error fetching rider tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userData?.id || userData?._id) {
      fetchTasks();
      // Sync availability from userData
      if (userData.status) {
        setIsAvailable(userData.status === 'available');
      }
    }
  }, [userData, backendUrl]);

  useEffect(() => {
    if (socket) {
      // Listen for new task assignments
      socket.on("task-assigned", () => {
        console.log("New task assigned! Re-fetching...");
        toast.success("New task assigned!");
        fetchTasks();
        getAuthState(); // Refresh userData to update availability status
      });

      socket.on("task_completed", () => {
        console.log("Task completed! Re-fetching...");
        toast.success("Task completed successfully!");
        fetchTasks();
        getAuthState(); // Refresh userData to update availability status
      });

      socket.on("status_updated", (data) => {
        console.log("Status updated from admin! Refreshing...");
        getAuthState();
      });

      return () => {
        socket.off("task-assigned");
        socket.off("task_completed");
        socket.off("status_updated");
      };
    }
  }, [socket, userData]);

  const handleToggleAvailability = async () => {
    try {
      const newStatus = isAvailable ? 'notAvailable' : 'available';
      const { data } = await axios.post(`${backendUrl}/api/auth/update-status`, { 
        status: newStatus 
      }, { withCredentials: true });
      
      if (data.success) {
        setIsAvailable(!isAvailable);
        await getAuthState();
        toast.success(`Status updated to ${newStatus}`);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
    } finally {
      setShowStatusModal(false);
    }
  };

  const stats = [
    {
      icon: Bike,
      label: "Active Deliveries",
      value: tasks.filter(t => t.status === 'accepted' || t.status === 'on the way').length.toString(),
      trend: 0
    },
    {
      icon: CheckCircle,
      label: "Total Complete",
      value: tasks.filter(t => t.status === 'delivered').length.toString(),
      trend: 0
    },
    {
      icon: PackageSearch,
      label: "Pending",
      value: tasks.filter(t => t.status === 'pending').length.toString(),
      trend: 0
    },
    {
      icon: XCircle,
      label: "Rejected",
      value: tasks.filter(t => t.status === 'rejected').length.toString(),
      trend: 0
    },
  ];

  const recentTasks = tasks
    .filter(t => t.status !== 'delivered' && t.status !== 'rejected')
    .slice(0, 5)
    .map(task => ({
      id: `ORD-${task._id?.slice(-6).toUpperCase() || 'TASK'}`,
      status: task.status.charAt(0).toUpperCase() + task.status.slice(1),
      destination: task.requestTo?.address || "Branch Address",
      time: new Date(task.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      priority: "High"
    }));

  // Process data for the chart
  const processChartData = () => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const count = tasks.filter(t => 
        t.status === 'delivered' && 
        new Date(t.updatedAt).toISOString().split('T')[0] === date
      ).length;
      return {
        name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        deliveries: count
      };
    });
  };

  const chartData = processChartData();

  // Calculate shift time based on task activity (mocked but feels more real)
  const calculateShiftInfo = () => {
    const todayTasks = tasks.filter(t => 
      new Date(t.updatedAt).toDateString() === new Date().toDateString()
    ).length;
    
    if (todayTasks === 0) return { time: "0h 0m", desc: "Start your shift now" };
    
    const hours = Math.floor(todayTasks * 0.8);
    const minutes = (todayTasks * 15) % 60;
    return { 
      time: `${hours}h ${minutes}m`, 
      desc: `${todayTasks} tasks handled today` 
    };
  };

  const shiftInfo = calculateShiftInfo();

  return (
    <main className="p-4 lg:p-8 flex flex-col gap-8 max-w-7xl mx-auto relative">
      {/* Confirmation Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowStatusModal(false)}
          />
          <div className="bg-white w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl relative z-10 animate-in zoom-in-95 duration-300">
            <div className="p-8 text-center">
              <button
                onClick={() => setShowStatusModal(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-all"
              >
                <X size={20} />
              </button>

              <div className={`mx-auto w-20 h-20 rounded-3xl flex items-center justify-center mb-6 ${isAvailable ? "bg-amber-50 text-amber-500" : "bg-emerald-50 text-emerald-500"
                }`}>
                {isAvailable ? <AlertCircle size={40} /> : <CheckCircle size={40} />}
              </div>

              <h3 className="text-2xl font-black text-slate-900 mb-2">
                Switch to {isAvailable ? "Not Available" : "Available"}?
              </h3>
              <p className="text-slate-500 mb-8 leading-relaxed">
                {isAvailable
                  ? "You will stop receiving new delivery requests from nearby branches until you switch back."
                  : "You will begin receiving live delivery requests based on your current location."
                }
              </p>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all uppercase text-xs tracking-widest"
                >
                  Cancel
                </button>
                <button
                  onClick={handleToggleAvailability}
                  className={`py-4 text-white rounded-2xl font-bold transition-all uppercase text-xs tracking-widest shadow-lg ${isAvailable
                      ? "bg-slate-900 hover:bg-black shadow-slate-900/20"
                      : "bg-[#FF8C00] hover:bg-orange-600 shadow-orange-500/20"
                    }`}
                >
                  Yes, Switch
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Welcome Section */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, {userData?.name || "Rider"}! 👋
          </h1>
          <p className="text-slate-500 mt-1">You have {tasks.filter(t => t.status === 'accepted' || t.status === 'on the way').length} active deliveries scheduled for today.</p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border transition-all duration-300 ${isAvailable
            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
            : "bg-slate-100 text-slate-500 border-slate-200"
          }`}>
          <div className={`w-2 h-2 rounded-full ${isAvailable ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
          {isAvailable ? "Available" : "Not Available"}
        </div>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Activity Chart */}
      <section className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Delivery Activity</h2>
            <p className="text-sm text-slate-400 font-medium">Your performance over the last 7 days</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#FF8C00]" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Deliveries</span>
            </div>
          </div>
        </div>
        
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorDeliveries" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF8C00" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#FF8C00" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}}
                dy={10}
              />
              <YAxis 
                hide 
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '16px', 
                  border: 'none', 
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                  padding: '12px 16px'
                }}
                itemStyle={{ color: '#FF8C00', fontWeight: 'bold' }}
              />
              <Area 
                type="monotone" 
                dataKey="deliveries" 
                stroke="#FF8C00" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorDeliveries)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Deliveries */}
        <section className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
            <h2 className="font-bold text-slate-900">Recent Deliveries</h2>
            <button className="text-[#FF8C00] text-sm font-bold flex items-center hover:underline">
              View All <ChevronRight size={16} />
            </button>
          </div>
          <div className="divide-y divide-gray-50">
            {loading ? (
              <div className="p-12 text-center">
                <Loader2 className="animate-spin mx-auto text-[#FF8C00] mb-4" size={32} />
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Fetching Tasks...</p>
              </div>
            ) : recentTasks.length > 0 ? (
              recentTasks.map((task, i) => (
                <div key={i} className="px-6 py-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${task.status === 'Completed' ? 'bg-emerald-50 text-emerald-500' : 'bg-blue-50 text-blue-500'}`}>
                      <Bike size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{task.id}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin size={12} /> {task.destination}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-bold px-2 py-1 rounded-md inline-block ${task.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                      {task.status}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 font-medium italic">{task.time}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-20 text-center text-slate-400">
                <Bike size={40} className="mx-auto mb-4 opacity-20" />
                <p className="font-bold text-sm">No recent deliveries</p>
                <p className="text-xs mt-1">Assignments will appear here in real-time.</p>
              </div>
            )}
          </div>
        </section>

        {/* Live Status Card */}
        <section className={`rounded-3xl p-6 text-white flex flex-col justify-between overflow-hidden relative group transition-all duration-500 ${isAvailable ? "bg-slate-900" : "bg-slate-800"
          }`}>
          <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-[80px] -mr-16 -mt-16 opacity-20 group-hover:opacity-40 transition-all duration-500 ${isAvailable ? "bg-orange-500" : "bg-slate-500"
            }`} />

          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-white/10 rounded-lg">
                <Clock size={20} className={isAvailable ? "text-orange-400" : "text-slate-400"} />
              </div>
              <span className="font-bold text-sm tracking-wide uppercase">Shift Info</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">{shiftInfo.time}</h2>
            <p className="text-slate-400 text-sm">{shiftInfo.desc}</p>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <p className="text-xs text-slate-400 leading-relaxed italic">
              When set to "Available", you will receive real-time delivery requests from nearby branches.
            </p>
          </div>

          <button
            onClick={() => setShowStatusModal(true)}
            className={`mt-8 w-full py-4 rounded-2xl font-bold transition-all transform active:scale-[0.98] shadow-lg ${isAvailable
                ? "bg-[#FF8C00] hover:bg-orange-600 shadow-orange-500/20"
                : "bg-slate-700 hover:bg-slate-600 shadow-slate-900/20"
              }`}
          >
            {isAvailable ? "Not Available" : "Available"}
          </button>
        </section>
      </div>
    </main>
  );
};

export default RiderDashboard;