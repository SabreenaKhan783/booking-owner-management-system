import { useEffect, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

// Tiny hand-rolled toast system — no dependencies.
const listeners = new Set();
let counter = 0;

export const toast = {
    show(message, type = "info") {
        const id = ++counter;
        listeners.forEach((fn) => fn({ id, message, type }));
        setTimeout(() => {
            listeners.forEach((fn) => fn({ id, remove: true }));
        }, 3800);
    },
    success: (m) => toast.show(m, "success"),
    error: (m) => toast.show(m, "error"),
    info: (m) => toast.show(m, "info"),
};

const ICONS = {
    success: <CheckCircle2 size={16} color="var(--green)" />,
    error: <AlertCircle size={16} color="var(--red)" />,
    info: <Info size={16} color="var(--blue)" />,
};

export function Toaster() {
    const [items, setItems] = useState([]);
    const ref = useRef(null);

    useEffect(() => {
        const handler = (payload) => {
            if (payload.remove) {
                setItems((prev) => prev.filter((t) => t.id !== payload.id));
            } else {
                setItems((prev) => [...prev.slice(-4), payload]);
            }
        };
        listeners.add(handler);
        ref.current = handler;
        return () => listeners.delete(handler);
    }, []);

    return (
        <div className="toast-wrap" role="status" aria-live="polite">
            {items.map((t) => (
                <div key={t.id} className={`toast ${t.type}`}>
                    {ICONS[t.type] || ICONS.info}
                    <span>{t.message}</span>
                </div>
            ))}
        </div>
    );
}
