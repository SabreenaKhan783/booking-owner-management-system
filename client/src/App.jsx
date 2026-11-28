import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/customer/Home.jsx";
import Search from "./pages/customer/Search.jsx";
import Recommend from "./pages/customer/Recommend.jsx";
import RestaurantDetail from "./pages/customer/RestaurantDetail.jsx";
import BookingConfirmation from "./pages/customer/BookingConfirmation.jsx";
import Dashboard from "./pages/customer/Dashboard.jsx";
import Register from "./pages/auth/Register.jsx";
import Login from "./pages/auth/Login.jsx";
import OwnerDashboard from "./pages/owner/OwnerDashboard.jsx";
import AdminLayout from "./pages/admin/AdminLayout.jsx";
import AdminDashboard from "./pages/admin/Dashboard.jsx";
import AdminRestaurants from "./pages/admin/Restaurants.jsx";
import AdminUsers from "./pages/admin/Users.jsx";
import AdminBookings from "./pages/admin/Bookings.jsx";
import AdminProfile from "./pages/admin/Profile.jsx";
import ProtectedRoute, { RoleGate, homeForRole } from "./components/auth/ProtectedRoute.jsx";
import { Toaster } from "react-hot-toast";

// Owners and admins are redirected away from every customer-facing page.
const blockNonCustomers = { blockedRoles: ["owner", "admin"], redirectTo: homeForRole };

export default function App() {
    return (
        <>
            <Toaster
                position="bottom-right"
                toastOptions={{
                    style: {
                        background: "#151515",
                        color: "#F5EBDD",
                        fontFamily: "Manrope, sans-serif",
                        fontSize: "12px",
                        letterSpacing: "0.02em",
                        borderRadius: "12px",
                        border: "1px solid rgba(217, 175, 65, 0.4)",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                    },
                }}
            />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<RoleGate {...blockNonCustomers}><Search /></RoleGate>} />
                <Route path="/recommend" element={<RoleGate {...blockNonCustomers}><Recommend /></RoleGate>} />
                <Route path="/restaurant/:slug" element={<RoleGate {...blockNonCustomers}><RestaurantDetail /></RoleGate>} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route
                    path="/booking/confirmation"
                    element={
                        <ProtectedRoute allowedRoles={["user"]}>
                            <BookingConfirmation />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/booking/:slug"
                    element={
                        <ProtectedRoute allowedRoles={["user"]}>
                            <BookingConfirmation />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["user"]}>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/owner/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["owner"]}>
                            <OwnerDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<AdminDashboard />} />
                    <Route path="restaurants" element={<AdminRestaurants />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="bookings" element={<AdminBookings />} />
                    <Route path="profile" element={<AdminProfile />} />
                </Route>
            </Routes>
        </>
    );
}
