import { useState, useContext, useEffect } from "react";
import { ArrowLeft, Save, Loader2, MapPin, Navigation, Crosshair, X, Search } from "lucide-react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { AppContext } from "../../../context/AppContext";
import axios from "axios";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";

// Fix for leaflet icon issue
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const UpdateBranch = () => {
  const { backendUrl } = useContext(AppContext);
  const navigate = useNavigate();
  const { id } = useParams();
  const locationState = useLocation().state;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    latitude: "",
    longitude: ""
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (query) => {
    const q = typeof query === 'string' ? query : searchQuery || formData.address;
    if (!q.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const { lat, lon, display_name } = data[0];
        setFormData(prev => ({ ...prev, address: display_name, latitude: lat, longitude: lon }));
        setSearchQuery(display_name);
      } else {
        alert("Location not found. Try being more specific.");
      }
    } catch (error) {
      console.error("Search error:", error);
      alert("Error searching location");
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        setFetching(true);
        let user = locationState?.user;
        
        if (!user) {
          // Fallback: fetch all branches and find by id
          const { data } = await axios.get(backendUrl + "/api/auth/users?role=branch");
          if (data.success) {
            user = data.users.find(u => u._id === id);
          }
        }

        if (user) {
          setFormData({
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            address: user.address || "",
            latitude: user.location?.latitude || "",
            longitude: user.location?.longitude || ""
          });
        } else {
          alert("Branch not found");
          navigate("/admin/branch");
        }
      } catch (error) {
        console.error("Error fetching branch:", error);
      } finally {
        setFetching(false);
      }
    };

    fetchUserDetails();
  }, [id, backendUrl, locationState, navigate]);

  const onChangeHandler = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const fetchAddress = async (lat, lon) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
      const data = await res.json();
      if (data && data.display_name) {
        setFormData(prev => ({ ...prev, address: data.display_name, latitude: lat, longitude: lon }));
      }
    } catch (error) {
      console.error("Error fetching address:", error);
      setFormData(prev => ({ ...prev, latitude: lat, longitude: lon }));
    }
  };

  const handleLiveLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await fetchAddress(latitude, longitude);
        setDetectingLocation(false);
      },
      (error) => {
        alert("Unable to retrieve your location: " + error.message);
        setDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Map Component to handle click events
  const LocationPicker = () => {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        fetchAddress(lat, lng);
      },
    });
    return formData.latitude && formData.longitude ? (
      <Marker position={[formData.latitude, formData.longitude]} />
    ) : null;
  };

  // Helper component to center map and fix size when modal opens
  const MapFixer = () => {
    const map = useMap();
    useEffect(() => {
      setTimeout(() => {
        map.invalidateSize();
      }, 300);
    }, [map]);
    return null;
  };

  // Helper component to center map when coordinates change
  const MapRecenter = ({ center }) => {
    const map = useMap();
    useEffect(() => {
      map.setView(center);
    }, [center, map]);
    return null;
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    
    if (!formData.latitude || !formData.longitude) {
      alert("Please select a location on the map or use live location.");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
        location: {
          latitude: formData.latitude,
          longitude: formData.longitude
        },
        role: "branch"
      };

      const { data } = await axios.put(`${backendUrl}/api/auth/user/${id}`, payload);

      if (data.success) {
        alert(data.message);
        navigate("/admin/branch");
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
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
        <Link to="/admin/branch" className="p-2 rounded-lg hover:bg-slate-200 transition-colors text-slate-500">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Update Branch</h1>
          <p className="text-sm mt-1 text-slate-500">Modify the details below to update branch information.</p>
        </div>
      </div>

      {/* Form Container */}
      <div className="bg-white rounded-2xl p-6 lg:p-8 w-full shadow-sm">
        <form className="flex flex-col gap-6" onSubmit={onSubmitHandler}>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-600">Branch Name</label>
              <input name="name" value={formData.name} onChange={onChangeHandler} required type="text" placeholder="e.g. Central City Hub" className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-600">Email Address</label>
              <input name="email" value={formData.email} onChange={onChangeHandler} required type="email" placeholder="branch@example.com" className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all" />
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-600">Contact Number</label>
              <input name="phone" value={formData.phone} onChange={onChangeHandler} required type="text" placeholder="+92 XXX XXXXXXX" className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all" />
            </div>
          </div>

          {/* Location Section */}
          <div className="flex flex-col gap-4">
            <label className="text-sm font-semibold text-slate-600 flex items-center gap-2">
              <MapPin size={16} className="text-[#FF8C00]" />
              Branch Location
            </label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2 flex-1">
                <div className="relative group">
                  <input 
                    name="address" 
                    value={formData.address} 
                    onChange={onChangeHandler} 
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearch(formData.address))}
                    required 
                    type="text" 
                    placeholder="Full address or area" 
                    className="px-4 py-2.5 pr-10 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all w-full" 
                  />
                  <button 
                    type="button"
                    onClick={() => handleSearch(formData.address)}
                    disabled={isSearching}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-[#FF8C00] transition-colors disabled:opacity-50"
                    title="Find on map"
                  >
                    {isSearching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                  </button>
                </div>
              </div>
              
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleLiveLocation}
                  disabled={detectingLocation}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition-all disabled:opacity-50"
                >
                  {detectingLocation ? <Loader2 size={14} className="animate-spin" /> : <Navigation size={14} />}
                  <span>{detectingLocation ? "Detecting..." : "Live Location"}</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => setShowMap(true)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white border-2 border-slate-900 text-slate-900 hover:bg-slate-50 transition-all"
                >
                  <MapPin size={14} />
                  <span>Pick on Map</span>
                </button>
              </div>
            </div>

            {(formData.latitude && formData.longitude) && (
              <p className="text-[10px] text-slate-400 font-medium">
                Coordinates: {Number(formData.latitude).toFixed(6)}, {Number(formData.longitude).toFixed(6)}
              </p>
            )}
          </div>

          <hr className="border-gray-50 my-2" />

          <div className="flex justify-end gap-3 flex-wrap">
            <Link to="/admin/branch" className="px-5 py-2.5 rounded-xl text-sm font-medium transition-colors text-slate-500 bg-slate-100 hover:bg-slate-200">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm bg-[#FF8C00] text-white hover:-translate-y-0.5 disabled:opacity-70 disabled:pointer-events-none"
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
              <span>{loading ? "Updating..." : "Update Branch"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Map Modal */}
      {showMap && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col animate-in zoom-in duration-300 relative">
            <div className="p-4 border-b flex flex-col gap-3 bg-slate-50">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-900">Select Branch Location</h3>
                  <p className="text-xs text-slate-500">Search for an area or click on the map</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setShowMap(false)}
                  className="p-2 rounded-full hover:bg-slate-200 text-slate-500 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Search for an address or area..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400"
                />
                <button 
                  type="button"
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {isSearching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                  <span>Search</span>
                </button>
              </div>
            </div>
            
            <div className="h-[400px] w-full relative">
              <MapContainer 
                center={formData.latitude && formData.longitude ? [formData.latitude, formData.longitude] : [24.8607, 67.0011]} 
                zoom={13} 
                style={{ height: "400px", width: "100%" }}
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />
                <LocationPicker />
                <MapFixer />
                {formData.latitude && formData.longitude && (
                  <MapRecenter center={[formData.latitude, formData.longitude]} />
                )}
              </MapContainer>
              <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 backdrop-blur px-3 py-2 rounded-lg shadow-lg border border-slate-100 max-w-[80%]">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Selected Address</p>
                <p className="text-xs font-semibold text-slate-800 line-clamp-2">
                  {formData.address || "Click on map to select..."}
                </p>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 flex justify-end gap-3">
              <button 
                type="button"
                onClick={() => setShowMap(false)}
                className="px-6 py-2 rounded-xl text-sm font-bold bg-[#FF8C00] text-white shadow-lg shadow-orange-500/20 hover:-translate-y-0.5 transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default UpdateBranch;
