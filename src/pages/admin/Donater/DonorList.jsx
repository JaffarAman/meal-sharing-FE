import { useState, useEffect, useContext } from "react";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";
import { Heart, Search, Loader2, Trash2, AlertTriangle, X, Calendar, MapPin, Phone, Edit } from "lucide-react";
import { Link } from "react-router-dom";
import { showAlert } from "../../../utils/AlertModal";

const DonorList = () => {
  const { backendUrl } = useContext(AppContext);
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteModal, setDeleteModal] = useState({ show: false, userId: null, userName: "" });
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredDonors = donors.filter(donor => {
    const matchesSearch = donor.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          donor.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          donor.phone?.includes(searchQuery);
    return matchesSearch;
  });

  const fetchDonors = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(backendUrl + "/api/auth/users?role=donor");
      if (data.success) {
        setDonors(data.users.reverse());
      }
    } catch (error) {
      console.error("Error fetching donors:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    try {
      setIsDeleting(true);
      const { data } = await axios.delete(`${backendUrl}/api/auth/user/${deleteModal.userId}`);
      if (data.success) {
        fetchDonors();
        setDeleteModal({ show: false, userId: null, userName: "" });
      }
    } catch (error) {
      showAlert(error.response?.data?.message || "Error deleting user", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, [backendUrl]);

  return (
    <main className="p-4 lg:p-8 flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Donor Management</h1>
        <p className="text-sm mt-1 text-slate-500">View and manage all registered donors in the system.</p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search donor name or email..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="text-xs font-medium text-slate-400 uppercase tracking-widest hidden lg:block">
          Showing {filteredDonors.length} Donors
        </div>
      </div>

      {/* Donation List Card/Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Donor Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Address</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date Joined</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Loader2 className="animate-spin" size={24} />
                      <p className="text-xs font-bold uppercase tracking-widest">Loading Donors...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredDonors.length > 0 ? (
                filteredDonors.map((donor) => (
                  <tr key={donor._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center text-[#FF8C00]">
                          <Heart size={16} fill="currentColor" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{donor.name}</div>
                          <div className="text-xs text-slate-400">{donor.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone size={14} className="text-slate-400" />
                        <span className="text-sm font-medium">{donor.phone || "N/A"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <MapPin size={14} />
                        <span className="text-sm line-clamp-1">{donor.address || "N/A"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Calendar size={14} />
                        <span className="text-xs">{new Date(donor.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${donor.isVerified ? 'bg-green-50 text-green-600 border-green-100' : 'bg-amber-50 text-amber-600 border-amber-100'} border`}>
                        {donor.isVerified ? "Verified" : "Pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Link 
                          to={`/admin/update-donor/${donor._id}`}
                          state={{ user: donor }}
                          className="p-2 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-all inline-flex"
                          title="Edit Donor"
                        >
                          <Edit size={18} />
                        </Link>
                        <button 
                          onClick={() => setDeleteModal({ show: true, userId: donor._id, userName: donor.name })}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all inline-flex"
                          title="Delete Donor"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-400 text-sm">
                    {searchQuery ? `No donors matching "${searchQuery}"` : "No donors found."}
                  </td>
                </tr>
              )}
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

export default DonorList;
