import { useEffect, useMemo, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import api from "../../lib/api";
import Avatar from "../../components/admin/Avatar.jsx";
import StatusBadge from "../../components/admin/StatusBadge.jsx";
import Modal from "../../components/admin/Modal.jsx";
import { SkeletonTable } from "../../components/admin/Skeleton.jsx";
import EmptyState from "../../components/admin/EmptyState.jsx";
import { toast } from "../../components/admin/Toast.jsx";
import { useAppContext } from "../../context/AppContext";

export default function AdminUsers() {
    const { user: me } = useAppContext();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState("");
    const [busyId, setBusyId] = useState(null);
    const [confirmTarget, setConfirmTarget] = useState(null);

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get("/admin/users");
            setUsers(res.data || []);
        } catch (e) {
            toast.error(e?.response?.data?.message || "Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return users;
        return users.filter(
            (u) =>
                u.name?.toLowerCase().includes(q) ||
                u.email?.toLowerCase().includes(q)
        );
    }, [users, query]);

    const canToggle = (u) => u.role !== "admin" && u._id !== me?._id;

    const toggleBlock = async () => {
        const target = confirmTarget;
        setBusyId(target._id);
        try {
            await api.put(`/admin/users/${target._id}/block`, { blocked: !target.isBlocked });
            toast.success(target.isBlocked ? `${target.name} unblocked` : `${target.name} blocked`);
            setConfirmTarget(null);
            await load();
        } catch (e) {
            toast.error(e?.response?.data?.message || "Action failed");
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div>
            <div className="toolbar">
                <div className="search-box">
                    <Search size={15} />
                    <input
                        className="admin-input"
                        type="search"
                        placeholder="Search by name or email…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        aria-label="Search users"
                    />
                </div>
            </div>

            {loading ? (
                <SkeletonTable rows={6} />
            ) : visible.length === 0 ? (
                <EmptyState icon={ShieldCheck} title="No users found" message="Try a different search." />
            ) : (
                <>
                    {/* Desktop table */}
                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: "right" }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map((u) => (
                                    <tr key={u._id}>
                                        <td>
                                            <div className="cell-user">
                                                <Avatar src={u.avatar} name={u.name} size="sm" />
                                                <div className="meta"><b>{u.name}</b></div>
                                            </div>
                                        </td>
                                        <td style={{ color: "var(--muted)" }}>{u.email}</td>
                                        <td><StatusBadge role={u.role} /></td>
                                        <td>
                                            <span className={`status-dot ${u.isBlocked ? "off" : "on"}`}>
                                                <i /> {u.isBlocked ? "Blocked" : "Active"}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: "right" }}>
                                            {canToggle(u) ? (
                                                <button
                                                    type="button"
                                                    className={`btn btn-sm ${u.isBlocked ? "btn-green" : "btn-danger-ghost"}`}
                                                    disabled={busyId === u._id}
                                                    onClick={() => setConfirmTarget(u)}
                                                >
                                                    {busyId === u._id ? <span className="spinner" /> : u.isBlocked ? "Unblock" : "Block"}
                                                </button>
                                            ) : (
                                                <span style={{ color: "var(--muted)", fontSize: 11 }}>—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile stacked cards */}
                    <div className="card-list">
                        {visible.map((u) => (
                            <div key={u._id} className="mini-card">
                                <div className="row">
                                    <div className="cell-user">
                                        <Avatar src={u.avatar} name={u.name} size="sm" />
                                        <div className="meta"><b>{u.name}</b><span>{u.email}</span></div>
                                    </div>
                                    <StatusBadge role={u.role} />
                                </div>
                                <div className="row">
                                    <span className={`status-dot ${u.isBlocked ? "off" : "on"}`}>
                                        <i /> {u.isBlocked ? "Blocked" : "Active"}
                                    </span>
                                    {canToggle(u) && (
                                        <button
                                            type="button"
                                            className={`btn btn-sm ${u.isBlocked ? "btn-green" : "btn-danger-ghost"}`}
                                            disabled={busyId === u._id}
                                            onClick={() => setConfirmTarget(u)}
                                        >
                                            {u.isBlocked ? "Unblock" : "Block"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            <Modal
                open={!!confirmTarget}
                onClose={() => setConfirmTarget(null)}
                title={confirmTarget?.isBlocked ? "Unblock User" : "Block User"}
                subtitle={
                    confirmTarget
                        ? `${confirmTarget.isBlocked ? "Restore access for" : "Prevent sign-in for"} ${confirmTarget.name} (${confirmTarget.email}).`
                        : ""
                }
                footer={
                    <>
                        <button type="button" className="btn btn-ghost" onClick={() => setConfirmTarget(null)}>Cancel</button>
                        <button
                            type="button"
                            className={confirmTarget?.isBlocked ? "btn btn-green" : "btn btn-danger-ghost"}
                            onClick={toggleBlock}
                            disabled={busyId === confirmTarget?._id}
                        >
                            {busyId === confirmTarget?._id ? <span className="spinner" /> : confirmTarget?.isBlocked ? "Unblock" : "Block"}
                        </button>
                    </>
                }
            />
        </div>
    );
}
