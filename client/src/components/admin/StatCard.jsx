import { useEffect, useRef, useState } from "react";

// Animates a number from 0 → target once mounted.
export function useCountUp(target, duration = 900) {
    const [value, setValue] = useState(0);
    const done = useRef(false);

    useEffect(() => {
        const end = Number(target) || 0;
        if (done.current || end === 0) {
            setValue(end);
            return;
        }
        done.current = true;
        let raf;
        const start = performance.now();
        const tick = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setValue(Math.round(end * eased));
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, duration]);

    return value;
}

export default function StatCard({ icon: Icon, label, value, highlight, pulse }) {
    const count = useCountUp(value);
    return (
        <div className={`stat-card ${highlight ? "highlight" : ""} ${pulse ? "pulse" : ""}`}>
            {Icon && (
                <div className="ico">
                    <Icon size={22} />
                </div>
            )}
            <div>
                <div className="num">{count.toLocaleString()}</div>
                <div className="lbl">{label}</div>
            </div>
        </div>
    );
}
