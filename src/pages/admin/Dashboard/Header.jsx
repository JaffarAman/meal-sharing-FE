import { Bell, Settings, Search } from "lucide-react";

const Header = () => {
  return (
    <header
      className="sticky top-0 z-50 flex justify-between items-center px-8 h-16 w-full"
      style={{
        background: "rgba(255,255,255,0.65)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.45)",
        boxShadow: "0 1px 12px rgba(255,140,0,0.05)",
      }}
    >
      {/* Brand */}
      <span className="font-extrabold text-slate-900 tracking-tight" style={{ fontSize: 18 }}>
        Saylani Meal Sharing
      </span>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "#94a3b8" }}
          />
          <input
            type="text"
            placeholder="Search data..."
            className="rounded-full text-sm outline-none transition-all"
            style={{
              background: "#edf1f5",
              border: "none",
              padding: "7px 16px 7px 32px",
              width: 220,
              fontFamily: "Outfit, sans-serif",
              fontSize: 13,
            }}
          />
        </div>

        {/* Icon Buttons */}
        <button
          className="p-2 rounded-lg transition-all active:scale-95"
          style={{ color: "#64748b" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(241,245,249,0.7)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <Bell size={18} />
        </button>
        <button
          className="p-2 rounded-lg transition-all active:scale-95"
          style={{ color: "#64748b" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(241,245,249,0.7)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <Settings size={18} />
        </button>

        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs"
          style={{
            background: "linear-gradient(135deg,#FF8C00,#ffb347)",
            border: "2px solid rgba(255,140,0,0.25)",
          }}
        >
          A
        </div>
      </div>
    </header>
  );
};

export default Header;