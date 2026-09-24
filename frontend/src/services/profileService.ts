import api from "../lib/api";

export interface ProfilePayload {
  name?: string;
  email?: string;
  phone?: string;
}

export const updateProfile = async (payload: ProfilePayload) => {
  const res = await api.put("/auth/profile", payload);
  return res.data;
};