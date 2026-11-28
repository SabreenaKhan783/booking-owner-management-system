import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import api from "../../lib/api";
import RestaurantCard from "../../components/admin/RestaurantCard.jsx";
import Modal from "../../components/admin/Modal.jsx";
import { SkeletonCard } from "../../components/admin/Skeleton.jsx";
import EmptyState from "../../components/admin/EmptyState.jsx";
import { toast } from "../../components/admin/Toast.jsx";
import { Store } from "lucide-react";

const FILTERS = ["all", "pending", "approved", "rejected", "suspended"];

export default function AdminRestaurants() {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [query, setQuery] = useState("");
    const [busyId, setBusyId] = useState(null);
    const [rejectTarget, setRejectTarget] = useState(null);
    const [suspendTarget, setSuspendTarget] = useState(null);
    const [reason, setReason] = useState("");
    const [reasonErr, setReasonErr] = useState("");

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get("/admin/restaurants");
            setRestaurants(res.data || []);
        } catch (e) {
            toast.error(e?.response?.data?.message || "Failed to load restaurants");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const counts = useMemo(() => {
        const c = { all: restaurants.length };
        for (const f of FILTERS.slice(1)) c[f] = restaurants.filter((r) => r.status === f).length;
        return c;
    }, [restaurants]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return restaurants.filter((r) => {
            if (filter !== "all" && r.status !== filter) return false;
            if (!q) return true;
            return (
                r.name?.toLowerCase().includes(q) ||
                r.cuisine?.toLowerCase().includes(q)
            );
        });
    }, [restaurants, filter, query]);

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
            <div className="toolbar">
                <div className="search-box">
                    <Search size={15} />
                    <input
                        className="admin-input"
                        type="search"
                        placeholder="Search by name or cuisine…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        aria-label="Search restaurants"
                    />
                </div>
                <div className="chip-row" role="group" aria-label="Status filter">
                    {FILTERS.map((f) => (
                        <button
                            key={f}
                            type="button"
                            className={`chip${filter === f ? " active" : ""}`}
                            onClick={() => setFilter(f)}
                        >
                            {f}
                            <span className="n">{counts[f] ?? 0}</span>
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="rest-grid">
                    {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
                </div>
            ) : visible.length === 0 ? (
                <EmptyState
                    icon={Store}
                    title="No restaurants found"
                    message={query || filter !== "all" ? "Try a different search or filter." : "No restaurants have registered yet."}
                />
            ) : (
                <div className="rest-grid">
                    {visible.map((r, i) => (
                        <div key={r._id} className="anim" style={{ "--i": Math.min(i, 10) }}>
                            <RestaurantCard
                                restaurant={r}
                                busy={busyId === r._id}
                                onApprove={(rest) => patchStatus(rest._id, "approved")}
                                onReject={(rest) => { setRejectTarget(rest); setReason(""); setReasonErr(""); }}
                                onSuspend={(rest) => setSuspendTarget(rest)}
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Reject modal */}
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
                <label htmlFor="reject-reason-2" style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 8, color: "var(--muted)" }}>
                    Reason (required)
                </label>
                <textarea
                    id="reject-reason-2"
                    className="admin-textarea"
                    placeholder="Tell the owner why this registration was rejected…"
                    value={reason}
                    onChange={(e) => { setReason(e.target.value); setReasonErr(""); }}
                />
                {reasonErr && <p className="input-error">{reasonErr}</p>}
            </Modal>

            {/* Suspend confirm modal */}
            <Modal
                open={!!suspendTarget}
                onClose={() => setSuspendTarget(null)}
                title="Suspend Restaurant"
                subtitle={suspendTarget ? `${suspendTarget.name} will be hidden from customers until re-approved.` : ""}
                footer={
                    <>
                        <button type="button" className="btn btn-ghost" onClick={() => setSuspendTarget(null)}>Cancel</button>
                        <button
                            type="button"
                            className="btn btn-warn-ghost"
                            onClick={() => {
                                patchStatus(suspendTarget._id, "suspended");
                                setSuspendTarget(null);
                            }}
                        >
                            Suspend
                        </button>
                    </>
                }
            />
        </div>
    );
}
