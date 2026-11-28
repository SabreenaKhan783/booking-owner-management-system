import { XIcon } from "lucide-react";

export default function RequestRejected({ restaurant }) {
    return (
        <div className="max-w-xl mx-auto bg-white border border-outline-variant/20 p-8 text-center shadow-sm rounded-md space-y-6">
            <XIcon size={40} className="mx-auto text-red-300" />
            <h2 className="font-display text-xl font-medium text-primary">Registration Denied</h2>
            <p className="text-sm text-black/55 leading-relaxed">
                Unfortunately, your request to list <strong>{restaurant?.name}</strong> has been rejected by our administration team.
            </p>
            {restaurant?.rejectionReason && (
                <div className="border border-red-200 bg-red-50 p-4 rounded-sm text-left space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-red-500">Rejection Reason</p>
                    <p className="text-xs text-black/70">{restaurant.rejectionReason}</p>
                </div>
            )}
            <p className="text-xs text-black/55 italic">
                You can update your restaurant details below and resubmit — editing a rejected restaurant sends it back for review.
            </p>
        </div>
    );
}
