import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useAppContext } from "../../context/AppContext";
import { updateProfile } from "../../services/profileService";
import { User, Mail, Phone, Save, Camera } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../lib/api";
export default function ProfileSettings() {
    const { user, updateUser } = useAppContext();
    const [name, setName] = useState(user?.name || "");
    const [email, setEmail] = useState(user?.email || "");
    const [phone, setPhone] = useState(user?.phone || "");
    const [saving, setSaving] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const handleAvatarChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be under 5MB");
            return;
        }
        setUploadingAvatar(true);
        try {
            const formData = new FormData();
            formData.append("image", file);
            const uploadRes = await api.post("/images/upload", formData);
            const updated = await updateProfile({
                avatar: uploadRes.data.imageUrl,
                avatarPublicId: uploadRes.data.publicId,
            });
            updateUser(updated);
            toast.success("Profile photo updated!");
        }
        catch (error) {
            toast.error(error?.response?.data?.message || "Failed to upload photo.");
        }
        finally {
            setUploadingAvatar(false);
            e.target.value = "";
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const updated = await updateProfile({ name, email, phone });
            updateUser(updated);
            toast.success("Profile updated successfully!");
        }
        catch (error) {
            toast.error(error?.response?.data?.message || error?.message || "Failed to update profile.");
        }
        finally {
            setSaving(false);
        }
    };
    return (_jsxs("div", { className: "max-w-xl space-y-6", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-display font-bold text-2xl text-[#F5EBDD]", children: "Profile Settings" }), _jsx("p", { className: "text-xs text-[#A8A29E]", children: "Update your personal details. Changes apply across your FOODIES account." })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-5 rounded-2xl glass-panel border border-white/10 p-6", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Full Name" }), _jsxs("div", { className: "relative", children: [_jsx(User, { size: 16, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" }), _jsx("input", { type: "text", required: true, value: name, onChange: (e) => setName(e.target.value), placeholder: "Your full name", className: "w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441]" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Email Address" }), _jsxs("div", { className: "relative", children: [_jsx(Mail, { size: 16, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" }), _jsx("input", { type: "email", required: true, value: email, onChange: (e) => setEmail(e.target.value), placeholder: "name@domain.com", className: "w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441]" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Phone Number" }), _jsxs("div", { className: "relative", children: [_jsx(Phone, { size: 16, className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A29E]" }), _jsx("input", { type: "tel", value: phone, onChange: (e) => setPhone(e.target.value), placeholder: "e.g. +92 300 1234567", className: "w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F5EBDD] placeholder-[#A8A29E]/50 focus:outline-none focus:border-[#D9A441]" })] })] }), _jsxs("div", { className: "space-y-1", children: [
  _jsx("label", { className: "block text-[10px] font-bold uppercase tracking-widest text-[#A8A29E]", children: "Profile Photo" }),
  _jsxs("div", { className: "flex items-center gap-4", children: [
    user?.avatar
      ? _jsx("img", { src: user.avatar, alt: "Profile", className: "w-14 h-14 rounded-full object-cover border-2 border-[#D9A441]/50" })
      : _jsx("div", { className: "w-14 h-14 rounded-full bg-[#D9A441] text-[#0B0B0B] flex items-center justify-center font-bold text-lg", children: user?.name?.charAt(0).toUpperCase() || "U" }),
    _jsxs("label", { className: "flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-white/20 hover:border-[#D9A441]/60 text-xs font-semibold text-[#F5EBDD] cursor-pointer transition-colors", children: [
      _jsx(Camera, { size: 14, className: "text-[#D9A441]" }),
      uploadingAvatar ? "Uploading..." : "Change Photo"
    ] }),
    _jsx("input", { type: "file", accept: "image/*", className: "hidden", onChange: handleAvatarChange, disabled: uploadingAvatar })
  ] })
] })
, _jsx("button", { type: "submit", disabled: saving, className: "w-full py-3 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#D9A441] text-[#0B0B0B] font-bold text-xs uppercase tracking-widest hover:opacity-95 transition-all cursor-pointer disabled:opacity-50", children: _jsxs("span", { className: "inline-flex items-center justify-center gap-2", children: [_jsx(Save, { size: 14 }), saving ? "Saving..." : "Save Changes"] }) })] })] }));
}
