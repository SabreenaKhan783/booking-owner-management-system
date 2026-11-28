export default function Skeleton({ width = "100%", height = 16, style = {} }) {
    return <div className="skeleton" style={{ width, height, ...style }} aria-hidden="true" />;
}

export function SkeletonCard() {
    return (
        <div className="admin-card" style={{ overflow: "hidden" }}>
            <Skeleton height={180} style={{ borderRadius: 0 }} />
            <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                <Skeleton width="55%" height={18} />
                <Skeleton width="80%" height={12} />
                <Skeleton width="40%" height={12} />
                <Skeleton width="100%" height={40} style={{ marginTop: 6 }} />
            </div>
        </div>
    );
}

export function SkeletonTable({ rows = 5 }) {
    return (
        <div className="table-scroll">
            <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} style={{ display: "flex", gap: 14, alignItems: "center" }}>
                        <Skeleton width={40} height={40} style={{ borderRadius: "50%" }} />
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                            <Skeleton width="30%" height={13} />
                            <Skeleton width="50%" height={11} />
                        </div>
                        <Skeleton width={70} height={22} />
                    </div>
                ))}
            </div>
        </div>
    );
}
