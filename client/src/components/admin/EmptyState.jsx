import { Inbox } from "lucide-react";

export default function EmptyState({ icon: Icon = Inbox, title, message, action }) {
    return (
        <div className="admin-card empty-state">
            <div className="ico"><Icon size={26} /></div>
            <h3>{title}</h3>
            {message && <p>{message}</p>}
            {action}
        </div>
    );
}
