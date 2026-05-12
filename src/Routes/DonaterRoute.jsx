import DonaterDashboard from "../pages/donater/Dashboard/DonaterDashboard";
import DonorSideBar from "../pages/donater/SideBar/DonorSideBar";
import DonationForm from "../pages/donater/Request/DonationForm";
import DonationHistory from "../pages/donater/History/DonationHistory";
import ProtectedRoute from "../components/ProtectedRoute";
import UserProfile from "../components/UserProfile";

const donaterRoutes = [
  {
    path: "donater",
    element: (
      <ProtectedRoute allowedRoles={['donor']}>
        <DonorSideBar />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <DonaterDashboard />,
      },
      {
        path: "dashboard",
        element: <DonaterDashboard />,
      },
      {
        path: "request",
        element: <DonationForm />,
      },
      {
        path: "history",
        element: <DonationHistory />,
      },
      {
        path: "profile",
        element: <UserProfile />,
      },
    ],
  },
];

export default donaterRoutes;
