import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    Store,
    Users,
    CalendarCheck,
    LogOut,
    Utensils,
    CircleUserRound,
} from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import Avatar from "../../components/admin/Avatar.jsx";
import { Toaster } from "../../components/admin/Toast.jsx";
import "./admin.css";

const NAV = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/restaurants", label: "Restaurants", icon: Store },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
];

const PAGE_META = {
    "/admin": { title: "Dashboard", sub: "Platform overview and pending approvals" },
    "/admin/restaurants": { title: "Restaurants", sub: "Review, approve and manage venue partners" },
    "/admin/users": { title: "Users", sub: "Customer and owner accounts" },
    "/admin/bookings": { title: "Bookings", sub: "Read-only view of every reservation" },
    "/admin/profile": { title: "Profile", sub: "Your admin account details and photo" },
};

const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
});

export default function AdminLayout() {
    const { user, logout } = useAppContext();
    const { pathname } = useLocation();
    const meta = PAGE_META[pathname] || PAGE_META["/admin"];

    return (
        <div className="admin-root">
            <div className="admin-shell">
                {/* Sidebar (desktop) / bottom tabs (mobile) */}
                <aside className="admin-sidebar">
                    <div className="admin-logo">
                        <div className="admin-logo-mark">
                            <Utensils size={20} />
                        </div>
                        <div>
                            <div className="admin-logo-name">FOODIES</div>
                            <div className="admin-logo-sub">Admin Console</div>
                        </div>
                    </div>

                    <nav className="admin-nav" aria-label="Admin navigation">
                        {NAV.map(({ to, label, icon: Icon, end }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={end}
                                className={({ isActive }) => `admin-nav-link${isActive ? " active" : ""}`}
                            >
                                <Icon size={17} /> {label}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="admin-side-foot">
                        <NavLink to="/admin/profile" className="admin-profile-link" aria-label="Open admin profile">
                            <Avatar name={user?.name} src={user?.avatar} size="sm" />
                            <div className="who">
                                <b>{user?.name || "Admin"}</b>
                                <span>Administrator</span>
                            </div>
                        </NavLink>
                        <button
                            type="button"
                            onClick={logout}
                            className="btn btn-ghost btn-sm"
                            aria-label="Sign out"
                            style={{ padding: "0 10px" }}
                        >
                            <LogOut size={15} />
                        </button>
                    </div>

                    <nav className="admin-mobile-tabs" aria-label="Admin navigation">
                        {NAV.map(({ to, label, icon: Icon, end }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={end}
                                className={({ isActive }) => (isActive ? "active" : "")}
                            >
                                <Icon size={18} />
                                {label}
                            </NavLink>
                        ))}
                    </nav>
                </aside>

                {/* Main */}
                <div className="admin-main">
                    <header className="admin-topbar">
                        <div>
                            <h1>{meta.title}</h1>
                            <p className="sub">{meta.sub}</p>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <p className="date">{today}</p>
                            <NavLink
                                to="/admin/profile"
                                aria-label="Admin profile"
                                style={{ color: "var(--muted)", display: "flex", alignItems: "center" }}
                            >
                                <CircleUserRound size={22} />
                            </NavLink>
                        </div>
                    </header>
                    <main className="admin-content">
                        <Outlet />
                    </main>
                </div>
            </div>
            <Toaster />
        </div>
    );
}
