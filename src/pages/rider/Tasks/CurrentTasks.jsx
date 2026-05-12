import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AppContext } from "../../../context/AppContext";
import { SocketContext } from "../../../context/SocketContext";
import { 
  Bike, 
  MapPin, 
  ArrowRight, 
  Clock, 
  Phone, 
  User, 
  ChevronRight,
  PackageCheck,
  Search,
  Filter,
  Loader2,
  Navigation
} from "lucide-react";
import { toast } from "react-hot-toast";

const TaskCard = ({ task }) => (
  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group">
    <div className="p-6">
      {/* Task Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#FF8C00] flex items-center justify-center font-bold">
            <PackageCheck size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 leading-none">{task.id}</h3>
            <span className="text-[10px] font-extrabold text-[#FF8C00] uppercase tracking-wider">
              {task.priority} Priority
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
            task.status === 'Ready for Pickup' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
          }`}>
            {task.status}
          </span>
        </div>
      </div>

      {/* Route Info */}
      <div className="relative space-y-8 before:absolute before:left-[10px] before:top-2 before:bottom-2 before:w-[2px] before:bg-dashed before:bg-slate-100">
        {/* Pickup (Kaha sa lanaa ha) */}
        <div className="relative pl-8">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[22px] h-[22px] rounded-full bg-white border-2 border-orange-500 flex items-center justify-center z-10">
            <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pickup Point (From Donor)</p>
            <h4 className="font-bold text-slate-900 mt-0.5">{task.pickup.location}</h4>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <User size={12} /> {task.pickup.contact}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Phone size={12} /> {task.pickup.phone}
              </div>
            </div>
          </div>
        </div>

        {/* Drop-off (Kis ko danaa ha) */}
        <div className="relative pl-8">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[22px] h-[22px] rounded-full bg-white border-2 border-slate-900 flex items-center justify-center z-10">
            <MapPin size={10} className="text-slate-900" fill="currentColor" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Drop-off Point (To Branch)</p>
            <h4 className="font-bold text-slate-900 mt-0.5">{task.dropoff.location}</h4>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Clock size={12} /> delivery by {task.dropoff.estimatedTime}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <PackageCheck size={12} /> {task.dropoff.recipient}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Actions */}
     <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-t border-slate-100 group-hover:bg-orange-50/50 transition-colors">
       <div className="flex items-center gap-2">
          <Clock size={16} className="text-slate-400" />
          <span className="text-sm font-bold text-slate-600">{task.timeLeft}</span>
       </div>
       <div className="flex items-center gap-2">
         <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest bg-slate-200/50 px-3 py-1.5 rounded-lg border border-slate-200">
           Waiting for Branch Verification
         </span>
       </div>
    </div>
  </div>
);

const CurrentTasks = () => {
  const { backendUrl, userData } = useContext(AppContext);
  const { socket } = useContext(SocketContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const fetchTasks = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      const { data } = await axios.get(`${backendUrl}/api/request`);
      if (data.success && data.data) {
        // Only show tasks that are NOT delivered or rejected
        const activeTasks = data.data.filter(t => t.status !== 'delivered' && t.status !== 'rejected');
        setTasks(activeTasks);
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
    }
  }, [userData, backendUrl]);

  useEffect(() => {
    if (socket) {
      const handleTaskAssigned = () => {
        console.log("New task assigned! Re-fetching tasks...");
        fetchTasks(false);
      };
      
      const handleTaskCompleted = () => {
        console.log("Task completed by branch! Re-fetching tasks...");
        fetchTasks(false);
      };

      socket.on("task-assigned", handleTaskAssigned);
      socket.on("task_completed", handleTaskCompleted);
      
      return () => {
        socket.off("task-assigned", handleTaskAssigned);
        socket.off("task_completed", handleTaskCompleted);
      };
    }
  }, [socket, userData]);



  const handleUpdateStatus = async (requestId, status) => {
    try {
      const { data } = await axios.post(`${backendUrl}/api/request/update-status`, {
        requestId,
        status
      });
      if (data.success) {
        toast.success("Status updated successfully!");
        fetchTasks();
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const allTasks = tasks.map(t => ({
    originalId: t._id,
    id: `ORD-${t._id?.slice(-6).toUpperCase()}`,
    status: t.status === 'accepted' ? 'Ready for Pickup' : t.status === 'on the way' ? 'On the Way' : t.status.charAt(0).toUpperCase() + t.status.slice(1),
    priority: "High",
    timeLeft: new Date(t.createdAt).toLocaleDateString(),
    pickup: {
      location: t.location || t.requestBy?.address || "Donor Address",
      contact: t.requestBy?.name || "Donor",
      phone: t.requestBy?.phone || "N/A"
    },
    dropoff: {
      location: t.requestTo?.address || "Branch Address",
      estimatedTime: "Today",
      recipient: t.requestTo?.name || "Branch Manager"
    },
    onUpdateStatus: handleUpdateStatus
  }));

  const filteredTasks = allTasks.filter(task => {
    const matchesSearch = task.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          task.pickup.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          task.dropoff.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeFilter === "All") return matchesSearch;
    return matchesSearch && task.status === activeFilter;
  });

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
             <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Active Logistics Queue</h1>
             {tasks.length > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 text-[10px] font-black uppercase tracking-widest">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                   GPS Live
                </div>
             )}
          </div>
          <p className="text-slate-500 mt-1">You have {filteredTasks.length} tasks matching your current view.</p>
        </div>
        
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-80 group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF8C00] transition-colors">
              <Search size={18} />
            </div>
            <input 
              type="text"
              placeholder="Search by ID or Location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-50 transition-all placeholder:text-slate-400 font-medium shadow-sm"
            />
          </div>
          <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
            {["All", "Ready for Pickup", "On the Way"].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeFilter === filter 
                  ? "bg-slate-900 text-white shadow-md shadow-slate-200" 
                  : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-gray-100 shadow-sm">
          <Loader2 className="animate-spin mx-auto text-[#FF8C00] mb-4" size={40} />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Loading Live Tasks...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {filteredTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>

          {filteredTasks.length === 0 && (
            <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300 mb-4 transition-transform hover:scale-110">
                <Search size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No matching tasks found</h3>
              <p className="text-slate-500 mt-1 max-w-xs mx-auto">Try adjusting your search terms or filters to find what you're looking for.</p>
              <button 
                onClick={() => {setSearchQuery(""); setActiveFilter("All");}}
                className="mt-6 text-[#FF8C00] font-bold text-sm hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CurrentTasks;
