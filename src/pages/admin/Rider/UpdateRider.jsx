import { useState, useContext, useEffect } from "react";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";
import { showAlert } from "../../../utils/AlertModal";

const UpdateRider = () => {
  const { backendUrl } = useContext(AppContext);
  const navigate = useNavigate();
  const { id } = useParams();
  const locationState = useLocation().state;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    vehicleType: "bike",
    vehicleNumber: ""
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        setFetching(true);
        let user = locationState?.user;

        if (!user) {
          const { data } = await axios.get(backendUrl + "/api/auth/users?role=foodRider");
          if (data.success) {
            user = data.users.find(u => u._id === id);
          }
        }

        if (user) {
          setFormData({
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            vehicleType: user.vehicle?.type || "bike",
            vehicleNumber: user.vehicle?.number || ""
          });
        } else {
          showAlert("Rider not found", "error");
          navigate("/admin/rider");
        }
      } catch (error) {
        console.error("Error fetching rider:", error);
      } finally {
        setFetching(false);
      }
    };

    fetchUserDetails();
  }, [id, backendUrl, locationState, navigate]);

  const onChangeHandler = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: "foodRider",
        vehicle: {
          type: formData.vehicleType,
          number: formData.vehicleNumber
        }
      };

      const { data } = await axios.put(`${backendUrl}/api/auth/user/${id}`, payload);

      if (data.success) {
        showAlert(data.message, "success");
        navigate("/admin/rider");
      } else {
        showAlert(data.message, "error");
      }
    } catch (error) {
      showAlert(error.response?.data?.message || "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <main className="p-4 lg:p-8 flex justify-center items-center h-full">
        <Loader2 className="animate-spin text-orange-500" size={40} />
      </main>
    );
  }

  return (
    <main className="p-4 lg:p-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/admin/rider" className="p-2 rounded-lg hover:bg-slate-200 transition-colors text-slate-500">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Update Rider</h1>
          <p className="text-sm mt-1 text-slate-500">Modify the details to update rider information.</p>
        </div>
      </div>

      {/* Form Container */}
      <div className="bg-white rounded-2xl p-6 lg:p-8 w-full shadow-sm">
        <form className="flex flex-col gap-6" onSubmit={onSubmitHandler}>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-600">Rider Name</label>
              <input name="name" value={formData.name} onChange={onChangeHandler} required type="text" placeholder="e.g. Hassan Ahmed" className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-600">Email Address</label>
              <input name="email" value={formData.email} onChange={onChangeHandler} required type="email" placeholder="hassan@example.com" className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-600">Contact Number</label>
              <input name="phone" value={formData.phone} onChange={onChangeHandler} required type="text" placeholder="+92 XXX XXXXXXX" className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-600">Vehicle Type</label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={onChangeHandler}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all bg-white"
              >
                <option value="bike">Bike</option>
                <option value="suzuki">Suzuki</option>
              </select>
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-600">Vehicle Number</label>
              <input name="vehicleNumber" value={formData.vehicleNumber} onChange={onChangeHandler} required type="text" placeholder="e.g. KHI-XXXX" className="px-4 py-2.5 rounded-xl border border-gray-100 text-sm focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all" />
            </div>
          </div>

          <hr className="border-gray-50 my-2" />

          <div className="flex justify-end gap-3 flex-wrap">
            <Link to="/admin/rider" className="px-5 py-2.5 rounded-xl text-sm font-medium transition-colors text-slate-500 bg-slate-100 hover:bg-slate-200">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm bg-[#FF8C00] text-white hover:-translate-y-0.5 disabled:opacity-70 disabled:pointer-events-none"
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
              <span>{loading ? "Updating..." : "Update Rider"}</span>
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default UpdateRider;
