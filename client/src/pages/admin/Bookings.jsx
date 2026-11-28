import { useEffect, useMemo, useState } from "react";
import { Search, CalendarCheck } from "lucide-react";
import api from "../../lib/api";
import Avatar from "../../components/admin/Avatar.jsx";
import StatusBadge from "../../components/admin/StatusBadge.jsx";
import { SkeletonTable } from "../../components/admin/Skeleton.jsx";
import EmptyState from "../../components/admin/EmptyState.jsx";
import { toast } from "../../components/admin/Toast.jsx";

const FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"];

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—";

export default function AdminBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [query, setQuery] = useState("");

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const res = await api.get("/admin/bookings");
                setBookings(res.data || []);
            } catch (e) {
                toast.error(e?.response?.data?.message || "Failed to load bookings");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const counts = useMemo(() => {
        const c = { all: bookings.length };
        for (const f of FILTERS.slice(1)) c[f] = bookings.filter((b) => b.status === f).length;
        return c;
    }, [bookings]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return bookings.filter((b) => {
            if (filter !== "all" && b.status !== filter) return false;
            if (!q) return true;
            return (
                b.user?.name?.toLowerCase().includes(q) ||
                b.user?.email?.toLowerCase().includes(q) ||
                b.restaurant?.name?.toLowerCase().includes(q)
            );
        });
    }, [bookings, filter, query]);

    const timeRange = (b) => {
        const start = b.startTime || b.time || "—";
        const end = b.endTime;
        return end ? `${start} – ${end}` : start;
    };

    const tableLabel = (b) =>
        b.tableId?.tableNumber || b.tableNumber ? `Table #${b.tableId?.tableNumber || b.tableNumber}` : "—";

    return (
        <div>
            <div className="toolbar">
                <div className="search-box">
                    <Search size={15} />
                    <input
                        className="admin-input"
                        type="search"
                        placeholder="Search customer or restaurant…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        aria-label="Search bookings"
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
                <SkeletonTable rows={6} />
            ) : visible.length === 0 ? (
                <EmptyState icon={CalendarCheck} title="No bookings found" message="Try a different search or filter." />
            ) : (
                <>
                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Restaurant</th>
                                    <th>Table</th>
                                    <th>Party</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map((b) => (
                                    <tr key={b._id}>
                                        <td>
                                            <div className="cell-user">
                                                <Avatar src={b.user?.avatar} name={b.user?.name} size="sm" />
                                                <div className="meta">
                                                    <b>{b.user?.name || "Guest"}</b>
                                                    <span>{b.user?.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{b.restaurant?.name || "—"}</td>
                                        <td className="mono">{tableLabel(b)}</td>
                                        <td>{b.guests} guests</td>
                                        <td>{fmtDate(b.date)}</td>
                                        <td className="mono">{timeRange(b)}</td>
                                        <td><StatusBadge status={b.status} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="card-list">
                        {visible.map((b) => (
                            <div key={b._id} className="mini-card">
                                <div className="row">
                                    <div className="cell-user">
                                        <Avatar src={b.user?.avatar} name={b.user?.name} size="sm" />
                                        <div className="meta"><b>{b.user?.name || "Guest"}</b><span>{b.restaurant?.name}</span></div>
                                    </div>
                                    <StatusBadge status={b.status} />
                                </div>
                                <div className="row"><span>Table</span><b className="mono">{tableLabel(b)}</b></div>
                                <div className="row"><span>Party</span><b>{b.guests} guests</b></div>
                                <div className="row"><span>Date</span><b>{fmtDate(b.date)}</b></div>
                                <div className="row"><span>Time</span><b className="mono">{timeRange(b)}</b></div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
