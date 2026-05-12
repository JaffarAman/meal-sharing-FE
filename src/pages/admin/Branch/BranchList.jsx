import { useState, useEffect, useContext } from "react";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";
import { Plus, MapPin, Search, Loader2, Trash2, AlertTriangle, X, Edit } from "lucide-react";
import { Link } from "react-router-dom";
import { showAlert } from "../../../utils/AlertModal";

const AddressCell = ({ address }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  if (!address) return <span>N/A</span>;
  
  const maxLength = 35;
  
  if (address.length <= maxLength) {
    return <span>{address}</span>;
  }
  
  return (
    <div>
      <span className="leading-relaxed">{isExpanded ? address : `${address.slice(0, maxLength)}...`}</span>
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="ml-2 text-[#FF8C00] hover:text-orange-600 text-[11px] font-bold tracking-wide uppercase transition-colors whitespace-nowrap"
      >
        {isExpanded ? "Show Less" : "Show More"}
      </button>
    </div>
  );
};

const BranchList = () => {
  const { backendUrl } = useContext(AppContext);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteModal, setDeleteModal] = useState({ show: false, userId: null, userName: "" });
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredBranches = branches.filter(branch => 
    branch.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(backendUrl + "/api/auth/users?role=branch");
      if (data.success) {
        setBranches(data.users.reverse());
      }
    } catch (error) {
      console.error("Error fetching branches:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    try {
      setIsDeleting(true);
      const { data } = await axios.delete(`${backendUrl}/api/auth/user/${deleteModal.userId}`);
      if (data.success) {
        fetchBranches();
        setDeleteModal({ show: false, userId: null, userName: "" });
      }
    } catch (error) {
      showAlert(error.response?.data?.message || "Error deleting user", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, [backendUrl]);

  return (
    <main className="p-4 lg:p-8 flex flex-col gap-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Branch Management</h1>
          <p className="text-sm mt-1 text-slate-500">Manage and view all registered branches across regions.</p>
        </div>
        <Link to="/admin/add-branch" className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm bg-[#FF8C00] text-white hover:-translate-y-0.5"
        >
          <Plus size={18} />
          <span>Add Branch</span>
        </Link>
      </div>

        {/* List Section */}
        <div className="bg-white rounded-2xl p-6" style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold" style={{ color: "#1e293b" }}>Active Branches</h2>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search branches..." 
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
                  <th className="pb-3 text-sm font-semibold px-4">Branch Name</th>
                  <th className="pb-3 text-sm font-semibold px-4">Email</th>
                  <th className="pb-3 text-sm font-semibold px-4">Location</th>
                  <th className="pb-3 text-sm font-semibold px-4">Contact Number</th>
                  <th className="pb-3 text-sm font-semibold px-4">Status</th>
                  <th className="pb-3 text-sm font-semibold px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center">
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <Loader2 className="animate-spin" size={24} />
                        <p className="text-xs font-bold uppercase tracking-widest">Loading Branches...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredBranches.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-slate-400">
                      {searchTerm ? `No branches matching "${searchTerm}"` : "No branches found."}
                    </td>
                  </tr>
                ) : filteredBranches.map(branch => (
                  <tr key={branch._id} style={{ borderBottom: "1px solid #f8fafc" }} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "rgba(255,140,0,0.1)", color: "#FF8C00" }}>
                          <MapPin size={14} />
                        </div>
                        <span className="font-semibold text-sm" style={{ color: "#1e293b" }}>{branch.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm" style={{ color: "#64748b" }}>{branch.email}</td>
                    <td className="py-4 px-4 text-sm" style={{ color: "#64748b", maxWidth: "250px" }}>
                      <AddressCell address={branch.address} />
                    </td>
                    <td className="py-4 px-4 text-sm" style={{ color: "#64748b" }}>{branch.phone}</td>
                    <td className="py-4 px-4 text-sm">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-600">Active</span>
                    </td>
                    <td className="py-4 px-4 text-sm">
                      <div className="flex gap-2">
                        <Link 
                          to={`/admin/update-branch/${branch._id}`}
                          state={{ user: branch }}
                          className="p-2 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-all inline-flex"
                          title="Edit Branch"
                        >
                          <Edit size={18} />
                        </Link>
                        <button 
                          onClick={() => setDeleteModal({ show: true, userId: branch._id, userName: branch.name })}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all inline-flex"
                          title="Delete Branch"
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

export default BranchList;
