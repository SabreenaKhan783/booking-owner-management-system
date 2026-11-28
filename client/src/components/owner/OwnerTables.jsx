import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Armchair, Check, X } from "lucide-react";
import api from "../../lib/api";

const LOCATIONS = [
    "Window Side",
    "Main Dining",
    "Private Alcove",
    "Rooftop Edge",
    "Outdoor Terrace",
    "Chef's Counter",
];

const emptyForm = { tableNumber: "", capacity: "4", location: "Main Dining", features: "" };

export default function OwnerTables() {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);

    const fetchTables = async () => {
        try {
            const res = await api.get("/owner/tables");
            setTables(res.data || []);
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to load tables");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTables();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingId) {
                await api.put(`/owner/tables/${editingId}`, {
                    tableNumber: form.tableNumber,
                    capacity: Number(form.capacity),
                    location: form.location,
                    features: form.features,
                });
                toast.success("Table updated");
            } else {
                await api.post("/owner/tables", {
                    tableNumber: form.tableNumber,
                    capacity: Number(form.capacity),
                    location: form.location,
                    features: form.features,
                });
                toast.success("Table added");
            }
            setForm(emptyForm);
            setEditingId(null);
            await fetchTables();
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to save table");
        } finally {
            setSaving(false);
        }
    };

    const startEdit = (table) => {
        setEditingId(table._id);
        setForm({
            tableNumber: table.tableNumber,
            capacity: String(table.capacity),
            location: table.location || "Main Dining",
            features: table.features || "",
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(emptyForm);
    };

    const toggleActive = async (table) => {
        try {
            await api.put(`/owner/tables/${table._id}`, { isActive: !table.isActive });
            await fetchTables();
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to update table");
        }
    };

    const handleDelete = async (table) => {
        if (!window.confirm(`Delete table ${table.tableNumber}?`)) return;
        try {
            await api.delete(`/owner/tables/${table._id}`);
            toast.success("Table deleted");
            await fetchTables();
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to delete table");
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-xs text-black/55">Loading tables...</div>;
    }

    return (
        <div className="bg-white border border-outline-variant/20 p-6 md:p-8 rounded-md shadow-sm space-y-6 text-left">
            <div className="flex items-center justify-between border-b border-outline-variant/10 pb-4">
                <div>
                    <h3 className="font-display text-lg font-medium text-primary flex items-center gap-2">
                        <Armchair size={18} className="text-secondary" /> Manage Tables
                    </h3>
                    <p className="text-[11px] text-black/55 mt-1">
                        Add, edit or deactivate tables. Inactive tables cannot be booked.
                    </p>
                </div>
                <span className="text-[10px] font-medium tracking-wider uppercase text-black/55">
                    {tables.length} table{tables.length === 1 ? "" : "s"}
                </span>
            </div>

            {/* Add / Edit form */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end bg-surface-container-low/30 border border-outline-variant/40 p-4 rounded-sm">
                <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-black/55 tracking-wider uppercase">Table No.</label>
                    <input
                        type="text"
                        required
                        value={form.tableNumber}
                        onChange={(e) => setForm({ ...form, tableNumber: e.target.value })}
                        placeholder="e.g. T1"
                        className="w-full bg-white border border-outline-variant/40 px-3 py-2 text-xs focus:border-secondary focus:outline-none rounded-sm"
                    />
                </div>
                <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-black/55 tracking-wider uppercase">Capacity</label>
                    <input
                        type="number"
                        min="1"
                        required
                        value={form.capacity}
                        onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                        className="w-full bg-white border border-outline-variant/40 px-3 py-2 text-xs focus:border-secondary focus:outline-none rounded-sm"
                    />
                </div>
                <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-black/55 tracking-wider uppercase">Location</label>
                    <select
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        className="w-full bg-white border border-outline-variant/40 px-3 py-2 text-xs focus:border-secondary focus:outline-none rounded-sm"
                    >
                        {LOCATIONS.map((l) => (
                            <option key={l} value={l}>{l}</option>
                        ))}
                    </select>
                </div>
                <div className="space-y-1">
                    <label className="block text-[10px] font-medium text-black/55 tracking-wider uppercase">Features</label>
                    <input
                        type="text"
                        value={form.features}
                        onChange={(e) => setForm({ ...form, features: e.target.value })}
                        placeholder="e.g. Window view"
                        className="w-full bg-white border border-outline-variant/40 px-3 py-2 text-xs focus:border-secondary focus:outline-none rounded-sm"
                    />
                </div>
                <div className="md:col-span-4 flex gap-2">
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 bg-primary hover:bg-secondary text-white px-4 py-2 text-[10px] font-medium tracking-wider uppercase transition-colors rounded-sm cursor-pointer disabled:opacity-50"
                    >
                        {editingId ? <Check size={12} /> : <Plus size={12} />}
                        {saving ? "Saving..." : editingId ? "Update Table" : "Add Table"}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            onClick={cancelEdit}
                            className="inline-flex items-center gap-1.5 border border-outline-variant/40 px-4 py-2 text-[10px] font-medium tracking-wider uppercase rounded-sm cursor-pointer"
                        >
                            <X size={12} /> Cancel
                        </button>
                    )}
                </div>
            </form>

            {/* Tables list */}
            {tables.length === 0 ? (
                <p className="text-center text-xs text-black/55 py-8">
                    No tables yet. Add your first table above so customers can reserve it.
                </p>
            ) : (
                <div className="divide-y divide-outline-variant/10 border border-outline-variant/20 rounded-sm">
                    {tables.map((table) => (
                        <div key={table._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                            <div className="flex items-center gap-4">
                                <span className="font-display font-bold text-sm text-primary w-14">{table.tableNumber}</span>
                                <div className="text-[11px] text-black/55 space-x-3">
                                    <span>{table.capacity} seats</span>
                                    <span>•</span>
                                    <span>{table.location}</span>
                                    {table.features && (<><span>•</span><span>{table.features}</span></>)}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => toggleActive(table)}
                                    className={`px-3 py-1 text-[10px] font-medium tracking-wider uppercase rounded-sm cursor-pointer border ${
                                        table.isActive
                                            ? "border-green-600/40 text-green-700 bg-green-50"
                                            : "border-black/20 text-black/45 bg-black/5"
                                    }`}
                                >
                                    {table.isActive ? "Active" : "Inactive"}
                                </button>
                                <button
                                    onClick={() => startEdit(table)}
                                    className="p-1.5 border border-outline-variant/40 hover:border-primary hover:text-primary rounded-sm cursor-pointer"
                                    title="Edit table"
                                >
                                    <Pencil size={13} />
                                </button>
                                <button
                                    onClick={() => handleDelete(table)}
                                    className="p-1.5 border border-outline-variant/40 hover:border-error hover:text-error rounded-sm cursor-pointer"
                                    title="Delete table"
                                >
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
