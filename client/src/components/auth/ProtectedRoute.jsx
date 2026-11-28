import { Fragment } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAppContext } from "../../context/AppContext";
import Loader from "../layout/Loader";

// Where each role lands by default
export const homeForRole = (role) =>
    role === "owner" ? "/owner/dashboard" : role === "admin" ? "/admin/dashboard" : "/dashboard";

export default function ProtectedRoute({ children, allowedRoles }) {
    const { isAuthenticated, user, loading } = useAppContext();
    const location = useLocation();

    if (loading) {
        return <Loader text="Loading Panel Access..." />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ returnTo: location.pathname + location.search }} />;
    }

    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        return <Navigate to={homeForRole(user.role)} replace />;
    }

    return <Fragment>{children}</Fragment>;
}

// For PUBLIC pages that certain roles must not see (e.g. owners on customer
// pages). Guests and allowed roles pass through; blocked roles are redirected.
export function RoleGate({ children, blockedRoles = [], redirectTo = "/" }) {
    const { user, loading } = useAppContext();

    if (loading) {
        return <Loader text="Loading..." />;
    }

    if (user && blockedRoles.includes(user.role)) {
        const target = typeof redirectTo === "function" ? redirectTo(user.role) : redirectTo;
        return <Navigate to={target} replace />;
    }

    return <Fragment>{children}</Fragment>;
}
