const STATUS_MAP = {
    pending: "pending",
    approved: "approved",
    rejected: "rejected",
    suspended: "suspended",
    confirmed: "confirmed",
    cancelled: "cancelled",
    completed: "completed",
};

const ROLE_MAP = { user: "role-user", owner: "role-owner", admin: "role-admin" };

export default function StatusBadge({ status, role }) {
    const cls = role ? ROLE_MAP[role] || "role-user" : STATUS_MAP[status] || "pending";
    return <span className={`badge ${cls}`}>{role || status}</span>;
}
