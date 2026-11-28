import { useRef, useState } from "react";
import { Camera, Save, ShieldCheck } from "lucide-react";
import api from "../../lib/api";
import { useAppContext } from "../../context/AppContext";
import Avatar from "../../components/admin/Avatar.jsx";
import StatusBadge from "../../components/admin/StatusBadge.jsx";
import { toast } from "../../components/admin/Toast.jsx";

export default function AdminProfile() {
    const { user, updateUser } = useAppContext();
    const fileRef = useRef(null);

    const [form, setForm] = useState({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
    });
    const [avatarFile, setAvatarFile] = useState(null);
    const [preview, setPreview] = useState(user?.avatar || null);
    const [saving, setSaving] = useState(false);

    const pickAvatar = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            toast.error("Please choose an image file");
            return;
        }
        setAvatarFile(file);
        setPreview(URL.createObjectURL(file));
        e.target.value = "";
    };

    const save = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) {
            toast.error("Name cannot be empty");
            return;
        }
        setSaving(true);
        try {
            const payload = {
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
            };

            if (avatarFile) {
                const fd = new FormData();
                fd.append("image", avatarFile);
                const up = await api.post("/images/upload", fd);
                payload.avatar = up.data.imageUrl;
                payload.avatarPublicId = up.data.publicId;
            }

            const res = await api.put("/auth/profile", payload);
            updateUser(res.data);
            setAvatarFile(null);
            toast.success("Profile updated");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="profile-grid">
            {/* Photo card */}
            <section className="admin-card profile-photo-card hoverable anim">
                <div className="avatar-picker" onClick={() => fileRef.current?.click()}>
                    <Avatar src={preview} name={form.name} size="xl" />
                    <span className="avatar-edit-hint" aria-hidden="true">
                        <Camera size={13} />
                    </span>
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        onChange={pickAvatar}
                        aria-label="Upload profile photo"
                        hidden
                    />
                </div>
                <h3 style={{ margin: "0 0 4px" }}>{form.name || "Admin"}</h3>
                <div className="profile-meta" style={{ justifyContent: "center", marginTop: 8 }}>
                    <StatusBadge role={user?.role || "admin"} />
                    <span className="status-dot on"><i /> Administrator</span>
                </div>
                <p className="hint" style={{ marginTop: 14, fontSize: 12, color: "var(--muted)" }}>
                    Click the photo to upload a new image. Stored securely in Cloudinary.
                </p>
                {avatarFile && (
                    <p style={{ fontSize: 12, color: "var(--gold-2)", marginTop: 8 }}>
                        New photo selected — click Save to apply.
                    </p>
                )}
            </section>

            {/* Details card */}
            <section className="admin-card anim" style={{ "--i": 1, padding: 24 }}>
                <div className="section-head" style={{ marginTop: 0 }}>
                    <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <ShieldCheck size={18} style={{ color: "var(--gold)" }} /> Account Details
                    </h2>
                </div>
                <form className="profile-form" onSubmit={save}>
                    <div className="field">
                        <label htmlFor="pf-name">Full name</label>
                        <input
                            id="pf-name"
                            className="admin-input"
                            type="text"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="pf-email">Email</label>
                        <input
                            id="pf-email"
                            className="admin-input"
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="pf-phone">Phone</label>
                        <input
                            id="pf-phone"
                            className="admin-input"
                            type="tel"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            placeholder="Optional"
                        />
                        <span className="hint">Used for account recovery and notifications.</span>
                    </div>
                    <div>
                        <button type="submit" className="btn btn-gold" disabled={saving} style={{ minHeight: 44 }}>
                            {saving ? <span className="spinner" /> : <><Save size={15} /> Save Changes</>}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
