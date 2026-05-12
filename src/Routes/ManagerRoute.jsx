import ManagerSideBar from "../pages/manager/SideBar/ManagerSideBar";
import ManagerDashboard from "../pages/manager/Dashboard/ManagerDashboard";
import ManageRequests from "../pages/manager/Requests/ManageRequests";
import ManageTasks from "../pages/manager/Tasks/ManageTasks";
import ManageRiders from "../pages/manager/Riders/ManageRiders";
import AddRider from "../pages/manager/Riders/AddRider";
import UpdateRider from "../pages/manager/Riders/UpdateRider";
import ProtectedRoute from "../components/ProtectedRoute";
import UserProfile from "../components/UserProfile";

const managerRoutes = [
  {
    path: "manager",
    element: (
      <ProtectedRoute allowedRoles={['branch']}>
        <ManagerSideBar />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <ManagerDashboard />,
      },
      {
        path: "requests",
        element: <ManageRequests />,
      },
      {
        path: "tasks",
        element: <ManageTasks />,
      },
      {
        path: "riders",
        element: <ManageRiders />,
      },
      {
        path: "riders/add",
        element: <AddRider />,
      },
      {
        path: "riders/update/:id",
        element: <UpdateRider />,
      },
      {
        path: "profile",
        element: <UserProfile />,
      },
    ],
  },
];

export default managerRoutes;
