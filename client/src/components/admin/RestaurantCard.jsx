import { useState } from "react";
import { MapPin } from "lucide-react";
import StatusBadge from "./StatusBadge.jsx";
import Avatar from "./Avatar.jsx";

const FALLBACK_IMG = "/placeholder.png";

export default function RestaurantCard({
    restaurant: r,
    busy = false,
    onApprove,
    onReject,
    onSuspend,
}) {
    const [imgFailed, setImgFailed] = useState(false);
    const status = r.status || "pending";
    const cover = r.image || (Array.isArray(r.gallery) && r.gallery[0]) || "";

    return (
        <article className="admin-card rest-card hoverable anim">
            <div className="rest-media">
                <img
                    src={imgFailed || !cover ? FALLBACK_IMG : cover}
                    alt={r.name}
                    loading="lazy"
                    onError={() => setImgFailed(true)}
                />
                <div className="badge-slot">
                    <StatusBadge status={status} />
                </div>
                {r.cuisine && <span className="cuisine-chip">{r.cuisine}</span>}
            </div>

            <div className="rest-body">
                <h3 className="rest-name">{r.name}</h3>
                <p className="rest-addr">
                    <MapPin size={13} /> {r.address || r.location || "—"}
                </p>

                {r.owner && (
                    <div className="rest-owner">
                        <Avatar src={r.owner.avatar} name={r.owner.name} size="sm" />
                        <div className="meta">
                            <b>{r.owner.name}</b>
                            <span>{r.owner.email}</span>
                        </div>
                    </div>
                )}

                {status === "rejected" && r.rejectionReason && (
                    <p className="reject-reason">Reason: {r.rejectionReason}</p>
                )}

                <div className="rest-actions">
                    {status !== "approved" && (
                        <button
                            type="button"
                            className="btn btn-green"
                            style={{ flex: 1 }}
                            disabled={busy}
                            onClick={() => onApprove?.(r)}
                        >
                            {busy ? <span className="spinner" /> : "Approve"}
                        </button>
                    )}
                    {status === "pending" && (
                        <button
                            type="button"
                            className="btn btn-danger-ghost"
                            style={{ flex: 1 }}
                            disabled={busy}
                            onClick={() => onReject?.(r)}
                        >
                            Reject
                        </button>
                    )}
                    {status === "approved" && (
                        <button
                            type="button"
                            className="btn btn-warn-ghost"
                            style={{ flex: 1 }}
                            disabled={busy}
                            onClick={() => onSuspend?.(r)}
                        >
                            Suspend
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}
