import { useState, useEffect, useContext } from "react";
import { AppContext } from "../../../context/AppContext";
import { SocketContext } from "../../../context/SocketContext";
import axios from "axios";
import { Plus, Bike, Search, Loader2, Trash2, AlertTriangle, X, Edit } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";

const ManageRiders = () => {
  const { backendUrl } = useContext(AppContext);
  const { socket } = useContext(SocketContext);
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
      const { data } = await axios.get(backendUrl + "/api/auth/users?role=foodRider", { withCredentials: true });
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
        toast.success(data.message);
        fetchRiders();
        setDeleteModal({ show: false, userId: null, userName: "" });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Error deleting user");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchRiders();
  }, [backendUrl]);

  useEffect(() => {
    if (socket) {
      const handleUpdate = () => {
        console.log("Rider status change detected via socket. Refreshing...");
        fetchRiders();
      };

      socket.on("task-assigned", handleUpdate);
      socket.on("task_completed", handleUpdate);
      socket.on("status_updated", handleUpdate);

      return () => {
        socket.off("task-assigned", handleUpdate);
        socket.off("task_completed", handleUpdate);
        socket.off("status_updated", handleUpdate);
      };
    }
  }, [socket]);

  return (
    <main className="p-4 lg:p-8 flex flex-col gap-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rider Management</h1>
          <p className="text-sm mt-1 text-slate-500">Monitor and manage your branch delivery riders.</p>
        </div>
        <Link to="/manager/riders/add" className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm bg-[#FF8C00] text-white hover:-translate-y-0.5"
        >
          <Plus size={18} />
          <span>Add Rider</span>
        </Link>
      </div>

      {/* List Section */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-lg font-bold text-slate-800">Branch Riders</h2>
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search riders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 pl-9 pr-4 py-2 text-sm rounded-lg border border-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-100 bg-slate-50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400">
                <th className="pb-3 text-sm font-semibold px-4">Rider Name</th>
                <th className="pb-3 text-sm font-semibold px-4">Email</th>
                <th className="pb-3 text-sm font-semibold px-4">Contact</th>
                <th className="pb-3 text-sm font-semibold px-4">Vehicle</th>
                <th className="pb-3 text-sm font-semibold px-4">Vehicle No</th>
                <th className="pb-3 text-sm font-semibold px-4">Status</th>
                <th className="pb-3 text-sm font-semibold px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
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
                <tr key={rider._id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center bg-orange-50 text-[#FF8C00]">
                        <Bike size={14} />
                      </div>
                      <span className="font-semibold text-sm text-slate-800">{rider.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-500">{rider.email}</td>
                  <td className="py-4 px-4 text-sm text-slate-500">{rider.phone}</td>
                  <td className="py-4 px-4 text-sm text-slate-500">{rider.vehicle?.type || "N/A"}</td>
                  <td className="py-4 px-4 text-sm font-medium text-slate-700">{rider.vehicle?.number || "N/A"}</td>
                  <td className="py-4 px-4 text-sm">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${rider.status === 'available' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                      {rider.status === 'available' ? "Available" : "Busy"}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm">
                    <div className="flex gap-2">
                      <Link
                        to={`/manager/riders/update/${rider._id}`}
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

export default ManageRiders;
