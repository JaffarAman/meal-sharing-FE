import { useState, useContext, useEffect } from "react";
import {
  LayoutDashboard,
  Inbox,
  Truck,
  Users,
  LogOut,
  Menu,
  X,
  Snowflake,
  LifeBuoy,
  User
} from "lucide-react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { SocketContext } from "../../../context/SocketContext";
import { AppContext } from "../../../context/AppContext";
import { toast } from "react-hot-toast";

const navItems = [
  { icon: LayoutDashboard, label: "Overview", path: "/manager" },
  { icon: Inbox, label: "Incoming Requests", path: "/manager/requests" },
  { icon: Truck, label: "Active Tasks", path: "/manager/tasks" },
  { icon: Users, label: "Branch Riders", path: "/manager/riders" },
];

const ManagerSideBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { socket, isConnected, socketError } = useContext(SocketContext);
  const { userData, logout } = useContext(AppContext);

  useEffect(() => {
    if (!socket) {
      console.log("MANAGER SIDEBAR: No socket instance available");
      return;
    }

    console.log("MANAGER SIDEBAR: Setting up socket listeners. Connected:", isConnected);

    const handleNewRequest = (data) => {
      console.log("MANAGER SIDEBAR: 🥡 Received new_donation_request:", data);
      toast.success(`New Incoming Request: ${data.foods?.[0]?.name || "Donation"}`, {
        duration: 8000,
        icon: '🥡',
        style: {
          borderRadius: '12px',
          background: '#0f172a',
          color: '#fff',
          fontWeight: 'bold',
          fontSize: '13px'
        },
        onClick: () => navigate('/manager/requests')
      });
    };

    socket.on("connect", () => console.log("MANAGER SIDEBAR: Socket Connected"));
    socket.on("disconnect", () => console.log("MANAGER SIDEBAR: Socket Disconnected"));
    socket.on("new_donation_request", handleNewRequest);

    return () => {
      console.log("MANAGER SIDEBAR: Cleaning up socket listeners");
      socket.off("new_donation_request", handleNewRequest);
    };
  }, [socket, navigate, isConnected]);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleSignOut = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#f3f7fa]" style={{ fontFamily: "Outfit, sans-serif" }}>
      {/* Mobile Top Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden">
            <img src="/saylani logo.png" alt="Saylani Logo" className="w-full h-full object-contain" />
          </div>
          <span className="font-bold text-slate-900 text-sm">Saylani Meal Sharing</span>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg bg-orange-50 text-[#FF8C00] transition-colors active:scale-95"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Backdrop for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Aside */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 z-50 flex flex-col p-4 gap-2 transition-transform duration-300 lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        style={{
          background: "rgba(248,250,252,0.88)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderRight: "1.5px solid rgba(226,232,240,0.4)",
        }}
      >
        <div className="mt-4 mb-6 px-4 hidden lg:block">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden">
               <img src="/saylani logo.png" alt="Saylani Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-slate-900 leading-tight" style={{ fontSize: 14 }}>
                  {userData?.name || "Saylani Manager"}
                </h2>
                <div 
                  className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'} animate-pulse`} 
                  title={socketError || (isConnected ? "Socket Connected" : "Socket Disconnected")}
                />
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "#94a3b8" }}>
                {socketError ? <span className="text-red-400 normal-case font-bold">{socketError}</span> : "Branch Operations"}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:hidden flex items-center gap-3 px-4 mb-6 mt-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden">
            <img src="/saylani logo.png" alt="Saylani Logo" className="w-full h-full object-contain" />
          </div>
          <h2 className="font-bold text-slate-900">Saylani Menu</h2>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map(({ icon: Icon, label, path }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={label}
                to={path}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-300"
                style={{
                  color: active ? "#FF8C00" : "#575c5f",
                  background: active ? "white" : "transparent",
                  boxShadow: active ? "0 2px 8px rgba(0,0,0,0.07)" : "none",
                }}
              >
                <Icon size={18} strokeWidth={active ? 2.5 : 2} />
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Support Section */}
        <div className="px-4 py-6 rounded-xl bg-orange-50/50 border border-orange-100/50 mb-2 hidden lg:block">
          <div className="flex items-center gap-2 text-[#FF8C00] mb-2">
            <LifeBuoy size={18} />
            <span className="font-bold text-xs uppercase tracking-wider">Manager Support</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Facing issues with rider sync or donor verification? Contact admin.
          </p>
        </div>

        {/* Bottom Links */}
        <div className="px-2 py-4 flex flex-col gap-1">
          <Link
            to="/manager/profile"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all text-slate-500 hover:text-[#FF8C00] hover:bg-orange-50"
          >
            <User size={18} />
            <span>Profile</span>
          </Link>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all text-slate-500 hover:text-red-500 hover:bg-red-50"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-10">
        <div className="lg:ml-64 flex-1">
          <div className="pt-16 lg:pt-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerSideBar;
