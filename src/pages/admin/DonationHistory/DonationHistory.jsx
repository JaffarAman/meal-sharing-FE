import { useState, useEffect, useContext } from "react";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";
import { Search, Loader2, Calendar, MapPin, Package, HeartHandshake, History } from "lucide-react";

const DonationHistory = () => {
  const { backendUrl } = useContext(AppContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRequests = requests.filter(req => {
    const donorName = req.requestBy?.name || "";
    const branchName = req.requestTo?.name || "";
    const foodName = req.foods?.[0]?.name || "";
    const search = searchQuery.toLowerCase();
    
    return donorName.toLowerCase().includes(search) || 
           branchName.toLowerCase().includes(search) ||
           foodName.toLowerCase().includes(search) ||
           req.status.toLowerCase().includes(search);
  });

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(backendUrl + "/api/request");
      if (data.success && data.data) {
        setRequests(data.data.reverse());
      }
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [backendUrl]);

  const statusStyles = {
    pending: { bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-100" },
    accepted: { bg: "bg-green-50", text: "text-green-600", border: "border-green-100" },
    rejected: { bg: "bg-red-50", text: "text-red-600", border: "border-red-100" },
  };

  return (
    <main className="p-4 lg:p-8 flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <History className="text-[#FF8C00]" size={28} />
          Donation History
        </h1>
        <p className="text-sm mt-1 text-slate-500">View the complete history of all food donation requests.</p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search donor, branch, food or status..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="text-xs font-medium text-slate-400 uppercase tracking-widest hidden lg:block">
          Showing {filteredRequests.length} Requests
        </div>
      </div>

      {/* History List Card/Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Donor</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Branch & Rider</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Food Details</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Loader2 className="animate-spin" size={24} />
                      <p className="text-xs font-bold uppercase tracking-widest">Loading History...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredRequests.length > 0 ? (
                filteredRequests.map((req, index) => {
                  const donorName = req.requestBy?.name || "Unknown Donor";
                  const donorEmail = req.requestBy?.email || "";
                  const branchName = req.requestTo?.name || "Unassigned";
                  const riderName = req.deliveryRider?.name ? `Rider: ${req.deliveryRider.name}` : "";
                  const foodName = req.foods?.[0]?.name || "Food";
                  const foodWeight = req.foods?.[0]?.weigth ? `${req.foods[0].weigth}kg` : "";
                  const currentStyle = statusStyles[req.status] || statusStyles.pending;

                  return (
                    <tr key={req._id || index} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center text-[#FF8C00]">
                            <HeartHandshake size={16} fill="currentColor" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-slate-900">{donorName}</div>
                            <div className="text-xs text-slate-400">{donorEmail}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-slate-600">{branchName}</span>
                          {riderName && <span className="text-xs text-slate-400 mt-1">{riderName}</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <Package size={14} className="text-slate-400" />
                          <span className="text-sm font-medium">{foodName} {foodWeight && `(${foodWeight})`}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Calendar size={14} />
                          <span className="text-xs">{new Date(req.createdAt).toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${currentStyle.bg} ${currentStyle.text} ${currentStyle.border} border`}>
                          {req.status}
                        </span>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-400 text-sm">
                    {searchQuery ? `No requests matching "${searchQuery}"` : "No donation history found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};

export default DonationHistory;
