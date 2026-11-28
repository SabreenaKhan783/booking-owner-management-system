import api from "../lib/api";
export const updateProfile = async (payload) => {
    const res = await api.put("/auth/profile", payload);
    return res.data;
};
