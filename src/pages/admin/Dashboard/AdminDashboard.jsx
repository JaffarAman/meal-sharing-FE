import MetricsRow from "./Metricsrow";
import BentoRow from "./Bentorow";
import ChartsRow from "./Chartsrow";
import BottomRow from "./Bottomrow";

const AdminDashboard = () => {
  return (
    <main className="p-4 lg:p-8 flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Admin Dashboard</h1>
        <p className="text-sm text-slate-500">Overview of your network statistics</p>
      </div>

      {/* Row 1 — KPI Metric Cards */}
      <MetricsRow />

      {/* Row 2 — Welcome Card + Gauges */}
      <BentoRow />

      {/* Row 3 — Area Chart + Bar Chart */}
      <ChartsRow />

      {/* Row 4 — Dispatch Table + Activity Log */}
      <BottomRow />
    </main>
  );
};

export default AdminDashboard;