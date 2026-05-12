import { useState, useEffect, useContext } from "react";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";
import { Plus, Bike, Search, Loader2, Trash2, AlertTriangle, X, Edit } from "lucide-react";
import { Link } from "react-router-dom";
import { showAlert } from "../../../utils/AlertModal";

const RiderList = () => {
  const { backendUrl } = useContext(AppContext);
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteModal, setDeleteModal] = useState({ show: false, userId: null, userName: "" });
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredRiders = riders.filter(rider => {
    const s = searchTerm.toLowerCase();
    return (
      rider.name.toLowerCase().includes(s) ||
      rider.email.toLowerCase().includes(s) ||
      rider.phone.toLowerCase().includes(s) ||
      (rider.vehicle?.number && rider.vehicle.number.toLowerCase().includes(s))
    );
  });

  const fetchRiders = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(backendUrl + "/api/auth/users?role=foodRider");
      if (data.success) {
        setRiders(data.users.reverse());
      }
    } catch (error) {
      console.error("Error fetching riders:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    try {
      setIsDeleting(true);
      const { data } = await axios.delete(`${backendUrl}/api/auth/user/${deleteModal.userId}`);
      if (data.success) {
        fetchRiders();
        setDeleteModal({ show: false, userId: null, userName: "" });
      }
    } catch (error) {
      showAlert(error.response?.data?.message || "Error deleting user", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchRiders();
  }, [backendUrl]);

  return (
    <main className="p-4 lg:p-8 flex flex-col gap-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rider Management</h1>
          <p className="text-sm mt-1 text-slate-500">Monitor and manage all delivery riders in the network.</p>
        </div>
        <Link to="/admin/add-rider" className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm bg-[#FF8C00] text-white hover:-translate-y-0.5"
        >
          <Plus size={18} />
          <span>Add Rider</span>
        </Link>
      </div>

      {/* List Section */}
      <div className="bg-white rounded-2xl p-6" style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold" style={{ color: "#1e293b" }}>Active Riders</h2>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search riders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm rounded-lg border border-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-100"
              style={{ background: "#f8fafc" }}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ borderBottom: "1.5px solid #f1f5f9", color: "#64748b" }}>
                <th className="pb-3 text-sm font-semibold px-4">Rider Name</th>
                <th className="pb-3 text-sm font-semibold px-4">Email</th>
                <th className="pb-3 text-sm font-semibold px-4">Contact</th>
                <th className="pb-3 text-sm font-semibold px-4">Vehicle</th>
                <th className="pb-3 text-sm font-semibold px-4">Vehicle No</th>
                <th className="pb-3 text-sm font-semibold px-4">Status</th>
                <th className="pb-3 text-sm font-semibold px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Loader2 className="animate-spin" size={24} />
                      <p className="text-xs font-bold uppercase tracking-widest">Loading Riders...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredRiders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-slate-400">
                    {searchTerm ? `No riders matching "${searchTerm}"` : "No riders found."}
                  </td>
                </tr>
              ) : filteredRiders.map(rider => (
                <tr key={rider._id} style={{ borderBottom: "1px solid #f8fafc" }} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "rgba(255,140,0,0.1)", color: "#FF8C00" }}>
                        <Bike size={14} />
                      </div>
                      <span className="font-semibold text-sm" style={{ color: "#1e293b" }}>{rider.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm" style={{ color: "#64748b" }}>{rider.email}</td>
                  <td className="py-4 px-4 text-sm" style={{ color: "#64748b" }}>{rider.phone}</td>
                  <td className="py-4 px-4 text-sm" style={{ color: "#64748b" }}>{rider.vehicle?.type || "N/A"}</td>
                  <td className="py-4 px-4 text-sm font-medium" style={{ color: "#1e293b" }}>{rider.vehicle?.number || "N/A"}</td>
                  <td className="py-4 px-4 text-sm">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${rider.isAvailable ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                      {rider.isAvailable ? "Available" : "Busy"}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm">
                    <div className="flex gap-2">
                      <Link
                        to={`/admin/update-rider/${rider._id}`}
                        state={{ user: rider }}
                        className="p-2 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-all inline-flex"
                        title="Edit Rider"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => setDeleteModal({ show: true, userId: rider._id, userName: rider.name })}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all inline-flex"
                        title="Delete Rider"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-300 relative">
            <div className="p-6 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mb-4 shadow-inner">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">Confirm Delete</h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-8">
                Are you sure you want to delete <span className="font-bold text-slate-900">"{deleteModal.userName}"</span>? This action cannot be undone and all associated data will be removed.
              </p>

              <div className="flex w-full gap-3">
                <button
                  onClick={() => setDeleteModal({ show: false, userId: null, userName: "" })}
                  disabled={isDeleting}
                  className="flex-1 py-3 rounded-xl text-sm font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteUser}
                  disabled={isDeleting}
                  className="flex-1 py-3 rounded-xl text-sm font-bold bg-red-500 text-white shadow-lg shadow-red-500/20 hover:bg-red-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  <span>{isDeleting ? "Deleting..." : "Delete Now"}</span>
                </button>
              </div>
            </div>
            <button
              onClick={() => setDeleteModal({ show: false, userId: null, userName: "" })}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default RiderList;
