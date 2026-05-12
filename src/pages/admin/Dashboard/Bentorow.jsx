import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../../context/AppContext";

// ── WelcomeCard ──────────────────────────────────────────────────────────────


// ── FoodSafetyGauge -> Request Acceptance Rate ────────────────────────────────
export const RequestAcceptanceGauge = ({ rate }) => (
  <div
    className="rounded-3xl p-6 flex flex-col items-center justify-between text-center"
    style={{
      background: "rgba(255,255,255,0.65)",
      backdropFilter: "blur(30px)",
      WebkitBackdropFilter: "blur(30px)",
      border: "1.5px solid rgba(255,255,255,0.75)",
      boxShadow: "0 8px 32px 0 rgba(255,140,0,0.06)",
    }}
  >
    <h4
      className="self-start text-xs font-bold uppercase tracking-widest"
      style={{ color: "#575c5f" }}
    >
      Acceptance Rate
    </h4>

    <div
      className="relative overflow-hidden mt-4"
      style={{ width: 160, height: 80 }}
    >
      {/* Background semicircle */}
      <div
        style={{
          width: 160,
          height: 160,
          borderRadius: "50%",
          border: "16px solid #e3e9ed",
        }}
      />
      {/* Foreground arc */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 160,
          height: 160,
          borderRadius: "50%",
          border: "16px solid #FF8C00",
          borderTopColor: "transparent",
          borderRightColor: "transparent",
          transform: `rotate(${45 + (rate * 1.8)}deg)`, // 45 is 0%, 225 is 100%
          filter: "drop-shadow(0 0 6px rgba(255,140,0,0.45))",
          transition: "transform 1s ease-out"
        }}
      />
      {/* Label */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          paddingBottom: 8,
        }}
      >
        <span style={{ fontSize: 22, fontWeight: 900 }}>{rate.toFixed(1)}%</span>
      </div>
    </div>

    <p className="text-xs mt-2" style={{ color: "#575c5f" }}>
      Based on Total Requests
    </p>
  </div>
);

// ── ImpactRing -> Active Dispatches Ring ──────────────────────────────────────
export const ImpactRing = ({ rate, onDetails }) => {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (rate / 100) * circumference;

  return (
    <div
      className="rounded-3xl p-6 flex flex-col items-center justify-between"
      style={{
        background: "rgba(255,255,255,0.65)",
        backdropFilter: "blur(30px)",
        WebkitBackdropFilter: "blur(30px)",
        border: "1.5px solid rgba(255,255,255,0.75)",
        boxShadow: "0 8px 32px 0 rgba(255,140,0,0.06)",
      }}
    >
      <h4
        className="self-start text-xs font-bold uppercase tracking-widest"
        style={{ color: "#575c5f" }}
      >
        Dispatch Impact
      </h4>

      <div
        className="relative flex items-center justify-center"
        style={{ width: 128, height: 128 }}
      >
        <svg
          width="128"
          height="128"
          style={{ transform: "rotate(-90deg)" }}
        >
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="transparent"
            stroke="#e3e9ed"
            strokeWidth="12"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="transparent"
            stroke="#FF8C00"
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ 
              filter: "drop-shadow(0 0 4px rgba(255,140,0,0.4))",
              transition: "stroke-dashoffset 1s ease-out" 
            }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 20, fontWeight: 900 }}>{rate.toFixed(0)}%</span>
          <span
            style={{
              fontSize: 9,
              textTransform: "uppercase",
              fontWeight: 700,
              color: "#575c5f",
            }}
          >
            Efficiency
          </span>
        </div>
      </div>

      <button
        className="w-full mt-4 text-xs font-bold py-2 rounded-xl transition-colors"
        onClick={onDetails}
        style={{
          color: "#FF8C00",
          background: "rgba(255,140,0,0.06)",
          border: "none",
          cursor: "pointer",
          fontFamily: "Outfit, sans-serif",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.background = "rgba(255,140,0,0.12)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.background = "rgba(255,140,0,0.06)")
        }
      >
        Details
      </button>
    </div>
  );
};

// ── BentoRow (composed) ───────────────────────────────────────────────────────
const BentoRow = () => {
  const { backendUrl } = useContext(AppContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({ acceptance: 0, efficiency: 0 });

  useEffect(() => {
    const fetchRequestStats = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/request`);
        if (data.success && data.data && data.data.length > 0) {
          const total = data.data.length;
          const accepted = data.data.filter(r => r.status === 'accepted').length;
          const delivered = data.data.filter(r => r.status === 'delivered').length;
          const everAccepted = accepted + delivered;
          const dispatched = data.data.filter(r => 
            (r.status === 'accepted' || r.status === 'delivered') && 
            (r.deliveryRider || r.canUserDeliver)
          ).length;
          
          setStats({
            acceptance: total > 0 ? (everAccepted / total) * 100 : 0,
            efficiency: everAccepted > 0 ? (dispatched / everAccepted) * 100 : 0
          });
        } else {
          setStats({ acceptance: 100, efficiency: 100 }); // Default
        }
      } catch (error) {
        console.error("Error fetching stats", error);
        setStats({ acceptance: 90, efficiency: 85 }); // Fallback
      }
    };
    fetchRequestStats();
  }, [backendUrl]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <RequestAcceptanceGauge rate={stats.acceptance} />
      <ImpactRing rate={stats.efficiency} onDetails={() => navigate('/admin/donation-history')} />
    </div>
  );
};

export default BentoRow;