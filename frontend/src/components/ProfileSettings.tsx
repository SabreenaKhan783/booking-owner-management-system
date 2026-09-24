import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { updateProfile } from "../services/profileService";
import { User, Mail, Phone, Save } from "lucide-react";
import toast from "react-hot-toast";

export default function ProfileSettings() {
  const { user, updateUser } = useAppContext();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateProfile({ name, email, phone });
      updateUser(updated);
      toast.success("Profile updated successfully!");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h3 className="font-display font-bold text-2xl text-[#F5EBDD]">Profile Settings</h3>
        <p className="text-xs text-[#A8A29E]">Update your personal details. Changes apply across your DINE account.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl glass-panel border border-white/10 p-6">
        <div className="space-y-1">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Full Name</label>
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441]"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Email Address</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441]"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]">Phone Number</label>
          <div className="relative">
            <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +92 300 1234567"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-widest hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
        >
          <span className="inline-flex items-center justify-center gap-2">
            <Save size={14} />
            {saving ? "Saving..." : "Save Changes"}
          </span>
        </button>
      </form>
    </div>
  );
}