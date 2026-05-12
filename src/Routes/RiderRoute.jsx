import RiderDashboard from "../pages/rider/Dashboard/RiderDashboard";
import RiderSideBar from "../pages/rider/SideBar/RiderSideBar";
import CurrentTasks from "../pages/rider/Tasks/CurrentTasks";
import DeliveryHistory from "../pages/rider/History/DeliveryHistory";
import RiderProfile from "../pages/rider/Profile/RiderProfile";
import ProtectedRoute from "../components/ProtectedRoute";

const riderRoutes = [
  {
    path: "rider",
    element: (
      <ProtectedRoute allowedRoles={['foodRider']}>
        <RiderSideBar />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <RiderDashboard />,
      },
      {
        path: "dashboard",
        element: <RiderDashboard />,
      },
      {
        path: "tasks",
        element: <CurrentTasks />,
      },
      {
        path: "history",
        element: <DeliveryHistory />,
      },
      {
        path: "profile",
        element: <RiderProfile />,
      },
    ],
  },
];

export default riderRoutes;
