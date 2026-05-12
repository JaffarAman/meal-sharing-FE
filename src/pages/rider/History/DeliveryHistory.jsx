import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AppContext } from "../../../context/AppContext";
import { 
  History as HistoryIcon, 
  MapPin, 
  ChevronRight, 
  Calendar, 
  Map, 
  Clock,
  ArrowRight,
  PackageCheck,
  Search,
  Loader2,
  X,
  User,
  Phone,
  Package,
  Image as ImageIcon
} from "lucide-react";

const STATUS_COLORS = {
  pending: "bg-amber-50 text-amber-600 border-amber-100",
  accepted: "bg-blue-50 text-blue-600 border-blue-100",
  rejected: "bg-red-50 text-red-600 border-red-100",
  delivered: "bg-emerald-50 text-emerald-600 border-emerald-100",
};

const HistoryItem = ({ item, onClick }) => (
  <div 
    onClick={() => onClick(item)} 
    className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group cursor-pointer border-l-4 border-l-emerald-500"
  >
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
      {/* Date and ID */}
      <div className="flex items-center gap-4">
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
          <HistoryIcon size={20} />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-tight">{item.date}</p>
          <h4 className="font-extrabold text-slate-900 leading-tight">#{item.id}</h4>
        </div>
      </div>

      {/* Simplified Route */}
      <div className="md:col-span-2 flex items-center justify-between text-sm">
        <div className="flex-1">
          <p className="text-[10px] font-bold text-slate-400 uppercase">From</p>
          <p className="font-bold text-slate-800 line-clamp-1">{item.from}</p>
        </div>
        <div className="px-4 text-slate-300">
           <ArrowRight size={16} />
        </div>
        <div className="flex-1">
          <p className="text-[10px] font-bold text-slate-400 uppercase">To</p>
          <p className="font-bold text-slate-800 line-clamp-1">{item.to}</p>
        </div>
      </div>

      {/* Status & Action */}
      <div className="flex items-center justify-end gap-6 text-right">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase">Status</p>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${STATUS_COLORS[item.rawStatus] || STATUS_COLORS.accepted}`}>
            {item.rawStatus?.charAt(0).toUpperCase() + item.rawStatus?.slice(1)}
          </span>
        </div>
        <button className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center group-hover:bg-[#FF8C00] group-hover:text-white transition-all shadow-sm">
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  </div>
);

const DetailModal = ({ task, onClose }) => {
  if (!task) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
        {/* Header */}
        <div className="sticky top-0 bg-white p-6 border-b border-gray-100 flex justify-between items-center z-10 rounded-t-3xl">
          <div>
            <h3 className="text-xl font-black text-slate-900">Delivery Details</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">#{task.id}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status & Date */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`text-xs font-black uppercase px-3 py-1 rounded-lg border ${STATUS_COLORS[task.rawStatus] || STATUS_COLORS.accepted}`}>
              {task.rawStatus?.charAt(0).toUpperCase() + task.rawStatus?.slice(1)}
            </span>
            <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
              <Calendar size={12} /> {task.date}
            </span>
          </div>

          {/* Route Card */}
          <div className="bg-slate-50 rounded-2xl p-5 space-y-6">
            <div className="relative space-y-8 before:absolute before:left-[10px] before:top-4 before:bottom-4 before:w-[2px] before:bg-slate-200">
              {/* Pickup */}
              <div className="relative pl-8">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[22px] h-[22px] rounded-full bg-white border-2 border-orange-500 flex items-center justify-center z-10">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pickup — Donor</p>
                  <h4 className="font-bold text-slate-900 mt-0.5">{task.raw?.requestBy?.name || "Donor"}</h4>
                  <div className="flex items-center gap-4 mt-2 flex-wrap">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Phone size={12} /> {task.raw?.requestBy?.phone || "N/A"}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin size={12} /> {task.raw?.requestBy?.address || "Donor Address"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Dropoff */}
              <div className="relative pl-8">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[22px] h-[22px] rounded-full bg-white border-2 border-slate-900 flex items-center justify-center z-10">
                  <MapPin size={10} className="text-slate-900" fill="currentColor" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Drop-off — Branch</p>
                  <h4 className="font-bold text-slate-900 mt-0.5">{task.raw?.requestTo?.name || "Branch"}</h4>
                  <div className="flex items-center gap-4 mt-2 flex-wrap">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Phone size={12} /> {task.raw?.requestTo?.phone || "N/A"}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin size={12} /> {task.raw?.requestTo?.address || "Branch Address"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Donated Food Items */}
          <div>
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-wide mb-3 flex items-center gap-2">
              <Package size={16} className="text-[#FF8C00]" /> Donated Items
            </h4>
            <div className="space-y-3">
              {task.raw?.foods?.map((food, i) => (
                <div key={i} className="bg-white border border-gray-100 rounded-2xl p-4 flex gap-4">
                  {/* Food Image */}
                  {food.images?.[0]?.url ? (
                    <img 
                      src={food.images[0].url} 
                      alt={food.name} 
                      className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                      <ImageIcon size={24} className="text-slate-300" />
                    </div>
                  )}

                  {/* Food Info */}
                  <div className="flex-1">
                    <h5 className="font-bold text-slate-900">{food.name}</h5>
                    {food.description && (
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{food.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2 flex-wrap">
                      <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-50 px-2 py-1 rounded-md">
                        <User size={10} className="inline mr-1" />
                        Feeds {food.personCanEat} people
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-50 px-2 py-1 rounded-md">
                        ⚖️ {food.weigth} kg
                      </span>
                    </div>
                  </div>
                </div>
              )) || (
                <p className="text-sm text-slate-400 italic">No food items data</p>
              )}
            </div>
          </div>

          {/* Additional Images Gallery */}
          {task.raw?.foods?.some(f => f.images?.length > 1) && (
            <div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                <ImageIcon size={16} className="text-[#FF8C00]" /> All Photos
              </h4>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {task.raw.foods.flatMap((food, fi) => 
                  food.images?.map((img, ii) => (
                    <img 
                      key={`${fi}-${ii}`} 
                      src={img.url} 
                      alt={`Food ${fi + 1}`} 
                      className="w-full h-24 object-cover rounded-xl border border-gray-100"
                    />
                  )) || []
                )}
              </div>
            </div>
          )}

          {/* Note */}
          {task.raw?.note && (
            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
              <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Donor Note</p>
              <p className="text-sm text-amber-800 font-medium">{task.raw.note}</p>
            </div>
          )}

          {/* Ready At */}
          {task.raw?.willReadyAt && (
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Clock size={14} /> Food was ready at: {new Date(task.raw.willReadyAt).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const DeliveryHistory = () => {
  const { backendUrl, userData } = useContext(AppContext);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${backendUrl}/api/request?status=delivered`);
      if (data.success && data.data) {
        const formattedHistory = data.data.map(t => ({
          id: `LOG-${t._id?.slice(-4).toUpperCase()}`,
          date: new Date(t.updatedAt).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
          isoDate: new Date(t.updatedAt).toISOString().split('T')[0],
          from: t.requestBy?.name || "Donor",
          to: t.requestTo?.name || "Branch",
          rawStatus: t.status,
          raw: t
        }));
        
        setHistory(formattedHistory);
      }
    } catch (error) {
      console.error("Error fetching delivery history:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userData?.id || userData?._id) {
      fetchHistory();
    }
  }, [userData, backendUrl]);

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.to.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDate = dateFilter === "" || item.isoDate === dateFilter;
    
    return matchesSearch && matchesDate;
  });

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Delivery Archive</h1>
          <p className="text-slate-500 mt-1">
            {dateFilter ? `Deliveries for ${dateFilter}` : "A comprehensive record of your logistics operations. Click any item for full details."}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64 group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF8C00] transition-colors">
              <Search size={18} />
            </div>
            <input 
              type="text"
              placeholder="Search history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-50 transition-all placeholder:text-slate-400 font-medium shadow-sm"
            />
          </div>
          
          <div className="relative w-full sm:w-auto group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF8C00] transition-colors z-10 pointer-events-none">
              <Calendar size={18} />
            </div>
            <input 
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-[#FF8C00] focus:ring-4 focus:ring-orange-50 transition-all font-medium shadow-sm text-slate-600 cursor-pointer"
            />
            {dateFilter && (
              <button 
                onClick={() => setDateFilter("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                title="Clear date"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>

      {/* History Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
         <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
               <PackageCheck size={24} />
            </div>
            <div>
               <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Total Deliveries</p>
               <h4 className="text-xl font-black text-slate-900">{history.length}</h4>
            </div>
         </div>
         <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl">
               <Clock size={24} />
            </div>
            <div>
               <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Accepted</p>
               <h4 className="text-xl font-black text-slate-900">{history.filter(h => h.rawStatus === 'accepted').length}</h4>
            </div>
         </div>
         <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
               <Map size={24} />
            </div>
            <div>
               <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">This Month</p>
               <h4 className="text-xl font-black text-slate-900">
                 {history.filter(h => {
                   const d = new Date(h.raw?.createdAt);
                   const now = new Date();
                   return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
                 }).length}
               </h4>
            </div>
         </div>
      </div>

      {/* List of Previous Deliveries */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-20 text-center bg-white rounded-3xl border border-gray-100 shadow-sm">
            <Loader2 className="animate-spin mx-auto text-[#FF8C00] mb-4" size={40} />
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Fetching History...</p>
          </div>
        ) : (
          <>
            {filteredHistory.map((item) => (
              <HistoryItem key={item.id} item={item} onClick={setSelectedTask} />
            ))}
            
            {filteredHistory.length === 0 && (
              <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300 mb-4 transition-transform hover:scale-110">
                  <Search size={32} />
                </div>
                <h3 className="text-lg font-bold text-slate-900">No results found</h3>
                <p className="text-slate-500 mt-1 max-w-xs mx-auto">We couldn't find any history entries matching your filters.</p>
                <button 
                  onClick={() => { setSearchQuery(""); setDateFilter(""); }}
                  className="mt-6 text-[#FF8C00] font-bold text-sm hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
      {selectedTask && (
        <DetailModal task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </div>
  );
};

export default DeliveryHistory;
