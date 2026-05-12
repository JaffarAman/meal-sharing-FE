import AdminDashboard from "../pages/admin/Dashboard/AdminDashboard";
import AdminSideBar from "../pages/admin/SideBar/AdminSideBar";
import BranchList from "../pages/admin/Branch/BranchList";
import AddBranch from "../pages/admin/Branch/AddBranch";
import UpdateBranch from "../pages/admin/Branch/UpdateBranch";
import RiderList from "../pages/admin/Rider/RiderList";
import AddRider from "../pages/admin/Rider/AddRider";
import UpdateRider from "../pages/admin/Rider/UpdateRider";
import DonorList from "../pages/admin/Donater/DonorList";
import UpdateDonor from "../pages/admin/Donater/UpdateDonor";
import DonationHistory from "../pages/admin/DonationHistory/DonationHistory";
import ProtectedRoute from "../components/ProtectedRoute";
import UserProfile from "../components/UserProfile";

const adminRoutes = [
    {
        path: "admin",
        element: (
            <ProtectedRoute allowedRoles={['admin']}>
                <AdminSideBar />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,   // 👈 ye default route hai
                element: <AdminDashboard />
            },
            {
                path: "dashboard",
                element: <AdminDashboard />
            },
            {
                path: "branch",
                element: <BranchList />
            },
            {
                path: "add-branch",
                element: <AddBranch />
            },
            {
                path: "update-branch/:id",
                element: <UpdateBranch />
            },
            {
                path: "rider",
                element: <RiderList />
            },
            {
                path: "add-rider",
                element: <AddRider />
            },
            {
                path: "update-rider/:id",
                element: <UpdateRider />
            },
            {
                path: "donater",
                element: <DonorList />
            },
            {
                path: "update-donor/:id",
                element: <UpdateDonor />
            },
            {
                path: "donation-history",
                element: <DonationHistory />
            },
            {
                path: "profile",
                element: <UserProfile />
            }
        ]
    }
];

export default adminRoutes;