import { useEffect, useState } from "react";
import { Users, Store, CalendarCheck, Clock, CheckCircle2 } from "lucide-react";
import api from "../../lib/api";
import StatCard from "../../components/admin/StatCard.jsx";
import RestaurantCard from "../../components/admin/RestaurantCard.jsx";
import { SkeletonCard } from "../../components/admin/Skeleton.jsx";
import EmptyState from "../../components/admin/EmptyState.jsx";
import Modal from "../../components/admin/Modal.jsx";
import { toast } from "../../components/admin/Toast.jsx";

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [rejectTarget, setRejectTarget] = useState(null);
    const [reason, setReason] = useState("");
    const [reasonErr, setReasonErr] = useState("");

    const load = async () => {
        try {
            setLoading(true);
            const [s, r] = await Promise.all([
                api.get("/admin/stats"),
                api.get("/admin/restaurants"),
            ]);
            setStats(s.data);
            setRestaurants(r.data || []);
        } catch (e) {
            toast.error(e?.response?.data?.message || "Failed to load dashboard");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const patchStatus = async (id, status, extra = {}) => {
        setBusyId(id);
        try {
            await api.put(`/admin/restaurants/${id}/approve`, { status, ...extra });
            toast.success(`Restaurant ${status}`);
            await load();
        } catch (e) {
            toast.error(e?.response?.data?.message || "Action failed");
        } finally {
            setBusyId(null);
        }
    };

    const pending = restaurants.filter((r) => r.status === "pending");
    const pendingCount = stats?.restaurants?.pending ?? pending.length;

    const submitReject = () => {
        if (!reason.trim()) {
            setReasonErr("Please provide a rejection reason.");
            return;
        }
        patchStatus(rejectTarget._id, "rejected", { reason: reason.trim() });
        setRejectTarget(null);
        setReason("");
        setReasonErr("");
    };

    return (
        <div>
            <div className="stat-grid">
                <div className="anim" style={{ "--i": 0 }}>
                    <StatCard icon={Users} label="Users" value={stats?.users?.total ?? 0} />
                </div>
                <div className="anim" style={{ "--i": 1 }}>
                    <StatCard icon={Store} label="Restaurants" value={stats?.restaurants?.total ?? 0} />
                </div>
                <div className="anim" style={{ "--i": 2 }}>
                    <StatCard
                        icon={Clock}
                        label="Pending Approvals"
                        value={pendingCount}
                        highlight
                        pulse={pendingCount > 0}
                    />
                </div>
                <div className="anim" style={{ "--i": 3 }}>
                    <StatCard icon={CalendarCheck} label="Bookings" value={stats?.bookings?.total ?? 0} />
                </div>
            </div>

            <div className="section-head">
                <h2>Pending Restaurants</h2>
                {pending.length > 0 && <span className="count-badge">{pending.length}</span>}
            </div>

            {loading ? (
                <div className="rest-grid">
                    {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
                </div>
            ) : pending.length === 0 ? (
                <EmptyState
                    icon={CheckCircle2}
                    title="All caught up."
                    message="No restaurants waiting for approval."
                />
            ) : (
                <div className="rest-grid">
                    {pending.map((r, i) => (
                        <div key={r._id} className="anim" style={{ "--i": i }}>
                            <RestaurantCard
                                restaurant={r}
                                busy={busyId === r._id}
                                onApprove={(rest) => patchStatus(rest._id, "approved")}
                                onReject={(rest) => { setRejectTarget(rest); setReason(""); setReasonErr(""); }}
                            />
                        </div>
                    ))}
                </div>
            )}

            <Modal
                open={!!rejectTarget}
                onClose={() => setRejectTarget(null)}
                title="Reject Restaurant"
                subtitle={rejectTarget ? `Rejecting ${rejectTarget.name}` : ""}
                footer={
                    <>
                        <button type="button" className="btn btn-ghost" onClick={() => setRejectTarget(null)}>Cancel</button>
                        <button type="button" className="btn btn-danger-ghost" onClick={submitReject}>Confirm Reject</button>
                    </>
                }
            >
                <label htmlFor="reject-reason" style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 8, color: "var(--muted)" }}>
                    Reason (required)
                </label>
                <textarea
                    id="reject-reason"
                    className="admin-textarea"
                    placeholder="Tell the owner why this registration was rejected…"
                    value={reason}
                    onChange={(e) => { setReason(e.target.value); setReasonErr(""); }}
                />
                {reasonErr && <p className="input-error">{reasonErr}</p>}
            </Modal>
        </div>
    );
}
