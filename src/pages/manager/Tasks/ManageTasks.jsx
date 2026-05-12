import React, { useState, useEffect, useContext } from "react";
import { AppContext } from "../../../context/AppContext";
import { SocketContext } from "../../../context/SocketContext";
import axios from "axios";
import { toast } from "react-hot-toast";
import { 
  Truck, 
  MapPin, 
  Clock, 
  ArrowLeft,
  Search,
  Navigation,
  CheckCircle2,
  AlertCircle,
  MoreHorizontal,
  Map as MapIcon,
  CheckCircle,
  RefreshCw
} from "lucide-react";
import { Link } from "react-router-dom";
import ManagerModal from "../components/ManagerModal";
import LiveTracker from "../../../components/LiveTracker";

const ManageTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Modal states
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [loading, setLoading] = useState(false);
  const [liveLocations, setLiveLocations] = useState({});

  const { backendUrl } = useContext(AppContext);
  const { socket } = useContext(SocketContext);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${backendUrl}/api/request`, { withCredentials: true });
      console.log("MANAGE TASKS: Raw API Response:", data);
      if (data.success) {
        setTasks(data.data || []);
        console.log("MANAGE TASKS: Tasks state set to:", data.data);
      }
    } catch (error) {
      console.error("MANAGE TASKS: Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [backendUrl]);

  useEffect(() => {
    if (socket) {
      socket.on("rider_location_changed", (data) => {
        const { requestId, location } = data;
        setLiveLocations(prev => ({
          ...prev,
          [requestId]: [location.latitude, location.longitude]
        }));
      });

      return () => {
        socket.off("rider_location_changed");
      };
    }
  }, [socket]);

  const handleCompleteConfirm = async () => {
    if (!selectedTask) return;
    
    try {
      setLoading(true);
      const { data } = await axios.post(`${backendUrl}/api/request/update-status`, {
        requestId: selectedTask._id,
        status: "delivered"
      }, { withCredentials: true });

      if (data.success) {
        toast.success("Task completed and delivery verified!");
        fetchTasks(); // Refresh the full list from server
      }
    } catch (error) {
      console.error("Error finalizing task:", error);
      toast.error(error.response?.data?.message || "Failed to finalize task");
    } finally {
      setLoading(false);
      setShowCompleteModal(false);
      setSelectedTask(null);
    }
  };

  const [activeTab, setActiveTab] = useState("Active");

  const filteredTasks = tasks.filter(t => {
    const title = t.foods?.[0]?.name || "Donation";
    const riderName = t.deliveryRider?.name || "Unassigned";
    const searchMatch = title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        riderName.toLowerCase().includes(searchTerm.toLowerCase());
    
    let tabMatch = false;
    if (activeTab === "Active") {
      tabMatch = t.status === "accepted" || t.status === "on the way";
    } else if (activeTab === "Completed") {
      tabMatch = t.status === "delivered" || t.status === "completed";
    } else if (activeTab === "Canceled") {
      tabMatch = t.status === "cancelled" || t.status === "rejected";
    }

    return searchMatch && tabMatch;
  });

  return (
    <main className="p-4 lg:p-10 flex flex-col gap-8 min-h-screen" onClick={() => setActiveMenu(null)}>
      {/* Complete Confirmation Modal */}
      <ManagerModal
        isOpen={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
        title="Finalize Task"
        type="success"
        icon={CheckCircle}
        footer={
          <>
            <button onClick={() => setShowCompleteModal(false)} className="px-6 py-2 rounded-lg bg-white border border-gray-100 text-slate-400">Cancel</button>
            <button onClick={handleCompleteConfirm} className="px-6 py-2 rounded-lg bg-slate-900 text-white shadow-xl shadow-slate-900/10">Mark as Delivered</button>
          </>
        }
      >
        <div className="space-y-4 text-center py-4">
           <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <CheckCircle size={40} />
           </div>
           <h4 className="text-xl font-black text-slate-900">Task Completion</h4>
           <p className="text-slate-500 font-medium text-sm">
             Confirm that <span className="font-black text-slate-900">{selectedTask?.foods?.[0]?.name || "the donation"}</span> has been successfully delivered and inventory has been updated at the branch.
           </p>
        </div>
      </ManagerModal>

      {/* Track Mockup Modal */}
      <ManagerModal
        isOpen={showTrackModal}
        onClose={() => setShowTrackModal(false)}
        title="Live Fleet Tracker"
        type="warning"
        icon={Navigation}
        footer={
          <button onClick={() => setShowTrackModal(false)} className="px-8 py-2 rounded-lg bg-slate-900 text-white">Close Live View</button>
        }
      >
        <div className="space-y-4">
           <div className="w-full aspect-video rounded-xl bg-slate-100 relative overflow-hidden border border-gray-200">
              <LiveTracker 
                branchLocation={selectedTask?.requestTo?.location} 
                donorLocation={selectedTask?.location} 
                status={selectedTask?.status}
                realRiderPos={selectedTask ? liveLocations[selectedTask._id] : null}
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur p-3 rounded-lg border border-white shadow-lg z-[1000]">
                 <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-400">Rider: {selectedTask?.deliveryRider?.name || "Unassigned"}</span>
                    <span className="text-[10px] font-black uppercase text-[#FF8C00]">ETA: {selectedTask?.willReadyAt ? new Date(selectedTask.willReadyAt).toLocaleTimeString() : "N/A"}</span>
                 </div>
              </div>
           </div>
           <p className="text-xs text-center text-slate-400 font-bold uppercase tracking-widest italic">
             {selectedTask && liveLocations[selectedTask._id] ? "Live GPS Telemetry Connected" : "Live GPS Telemetry (Real-time Simulation)"}
           </p>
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
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Active <span className="text-[#FF8C00]">Tasks</span></h1>
              <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Live Delivery & Pickup Tracking</p>
            </div>
          </div>
          <button onClick={fetchTasks} className="p-2.5 rounded-lg bg-white border border-gray-100 text-slate-400 hover:text-[#FF8C00] transition-all" title="Refresh">
             <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
           <div className="flex p-1 bg-white border border-gray-100 rounded-xl shadow-sm">
              {["Active", "Completed", "Canceled"].map((t) => (
                <button key={t} onClick={() => setActiveTab(t)} className={`px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${t === activeTab ? 'bg-slate-900 text-white' : 'text-slate-400 hover:bg-slate-50'}`}>
                  {t}
                </button>
              ))}
           </div>
           
           <div className="relative group flex-1 md:max-w-xs">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF8C00] transition-colors" size={16} />
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Find a task..."
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-gray-100 focus:border-orange-500/30 outline-none font-bold text-sm text-slate-600 transition-all shadow-sm"
              />
           </div>
        </div>
      </div>

      {/* Task Table/List View (Non-Card) */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-2xl shadow-slate-200/40 overflow-visible">
        <div className="overflow-visible min-h-[250px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-gray-100">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">ID & Task</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Rider</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Location</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">ETA</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTasks.length > 0 ? filteredTasks.map((task) => {
                const title = task.foods?.[0]?.name || "Donation";
                const riderName = task.deliveryRider?.name || "Unassigned";
                const location = task.requestBy?.address || task.requestTo?.address || "Unknown Location";
                const eta = task.willReadyAt ? new Date(task.willReadyAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "N/A";
                const status = task.status;
                const taskId = task._id.slice(-6).toUpperCase();

                return (
                <tr key={task._id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-orange-50 text-[#FF8C00]">
                        <Truck size={18} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-[#FF8C00] uppercase tracking-tighter leading-none mb-1">{taskId}</p>
                        <p className="font-black text-slate-900 text-sm">{title}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                        {riderName.charAt(0)}
                      </div>
                      <span className="text-sm font-bold text-slate-700">{riderName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                      <MapPin size={14} className="text-slate-300" />
                      <span className="truncate max-w-[150px]" title={location}>{location}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-orange-400" />
                      <span className="text-sm font-black text-slate-900">{eta}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${
                      status === 'in_transit' ? 'bg-orange-50 text-orange-600' : 
                      status === 'accepted' ? 'bg-blue-50 text-blue-600' :
                      status === 'delivered' ? 'bg-green-50 text-green-600' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right relative">
                     <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setSelectedTask(task); setShowTrackModal(true); }} title="Track" className="p-2 rounded-lg bg-white border border-gray-100 text-slate-400 hover:text-[#FF8C00] transition-all">
                           <Navigation size={16} />
                        </button>
                        {status !== 'delivered' && (
                          <button onClick={() => { setSelectedTask(task); setShowCompleteModal(true); }} title="Complete" className="p-2 rounded-lg bg-white border border-gray-100 text-slate-400 hover:text-green-500 transition-all">
                             <CheckCircle2 size={16} />
                          </button>
                        )}
                        <div className="relative">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setActiveMenu(activeMenu === task._id ? null : task._id); }} 
                            className={`p-2 rounded-lg border border-gray-100 transition-all ${activeMenu === task._id ? "bg-slate-900 text-white shadow-lg relative z-50" : "bg-white text-slate-300 hover:text-slate-600"}`}
                          >
                             <MoreHorizontal size={16} />
                          </button>
                          {activeMenu === task._id && (
                            <>
                              <div className="fixed inset-0 z-[9998]" onClick={() => setActiveMenu(null)} />
                              <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-2xl border border-gray-100 z-[9999] py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                                <button 
                                  onClick={() => { setSelectedTask(task); setShowTrackModal(true); setActiveMenu(null); }} 
                                  className="w-full px-4 py-2 text-left text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 flex items-center gap-2"
                                >
                                  <Navigation size={14} /> View Map
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                     </div>
                   </td>
                </tr>
              );}) : (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-400 font-bold uppercase text-xs tracking-widest">
                    No active tasks found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Alert Section (Sharp Borders) */}
      <div className="p-6 rounded-xl bg-slate-900 text-white flex items-center justify-between group overflow-hidden relative">
         <div className="relative z-10 flex items-center gap-5">
            <div className="w-12 h-12 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
               <AlertCircle size={24} />
            </div>
            <div>
               <h3 className="text-lg font-black mb-1 leading-tight">Live Dispatch Panel</h3>
               <p className="text-slate-400 text-xs font-medium">Monitoring fleet distribution in real-time. Data refreshes every 30s.</p>
            </div>
         </div>
         <button onClick={() => setShowTrackModal(true)} className="relative z-10 px-6 py-3 rounded-lg bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 active:scale-95 flex items-center gap-2">
           Open Live Map <Navigation size={14} />
         </button>
      </div>
    </main>
  );
};

export default ManageTasks;
