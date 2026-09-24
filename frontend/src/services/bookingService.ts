import api from "../lib/api";
import type { TableItem } from "./restaurantService";

export interface BookingPayload {
  restaurantId: string;
  restaurantName: string;
  restaurantImage?: string;
  restaurantAddress?: string;
  date: string;
  time: string;
  guests: number;
  table: TableItem;
  occasion?: string;
  specialRequests?: string;
}

export interface BookingRecord {
  _id?: string;
  bookingId: string;
  restaurant: {
    _id?: string;
    id?: string;
    name: string;
    image?: string;
    address?: string;
    location?: string;
    slug?: string;
  };
  date: string;
  time: string;
  guests: number;
  table: TableItem;
  occasion?: string;
  specialRequests?: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  createdAt: string;
}

/**
 * Create a booking. Requires authentication — throws if no token or API returns 401/403.
 * No local storage fallback: every booking must be persisted server-side.
 */
export const createBooking = async (payload: BookingPayload): Promise<BookingRecord> => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("You must be signed in to make a reservation.");
  }

  const res = await api.post("/bookings", {
    restaurantId: payload.restaurantId,
    date: payload.date,
    time: payload.time,
    guests: payload.guests,
    occasion: payload.occasion,
    specialRequests: payload.specialRequests,
    tableNumber: payload.table.tableNumber,
    tableLocation: payload.table.location,
  });

  const b = res.data;

  return {
    _id: b._id,
    bookingId: b.bookingId || `GR-${b._id?.slice(-8).toUpperCase()}`,
    restaurant: {
      _id: b.restaurant?._id,
      name: b.restaurant?.name || payload.restaurantName,
      image: b.restaurant?.image || payload.restaurantImage,
      address: b.restaurant?.address || payload.restaurantAddress,
      location: b.restaurant?.location,
      slug: b.restaurant?.slug,
    },
    date: payload.date,
    time: payload.time,
    guests: payload.guests,
    table: payload.table,
    occasion: payload.occasion,
    specialRequests: payload.specialRequests,
    status: b.status || "confirmed",
    createdAt: b.createdAt || new Date().toISOString(),
  };
};

/**
 * Fetch all bookings for the currently logged-in user from the server.
 * Maps server response to the BookingRecord shape used by the UI.
 */
export const getUserBookings = async (): Promise<BookingRecord[]> => {
  const res = await api.get("/bookings/my");
  const data: any[] = Array.isArray(res.data) ? res.data : [];

  return data.map((b) => ({
    _id: b._id,
    bookingId: b.bookingId || `GR-${b._id?.slice(-8).toUpperCase()}`,
    restaurant: {
      _id: b.restaurant?._id,
      name: b.restaurant?.name || "Restaurant",
      image: b.restaurant?.image || "/restaurant_1.png",
      address: b.restaurant?.address || "",
      location: b.restaurant?.location || "",
      slug: b.restaurant?.slug,
    },
    // b.date from MongoDB is an ISO string like "2026-09-10T00:00:00.000Z"
    date: b.date ? new Date(b.date).toISOString().split("T")[0] : "",
    time: b.time || "",
    guests: b.guests || 0,
    table: {
      id: b._id,
      tableNumber: b.tableNumber || "—",
      capacity: b.guests || 0,
      location: b.tableLocation || "Reserved",
      features: "Reserved Table",
      status: "booked" as const,
    },
    occasion: b.occasion,
    specialRequests: b.specialRequests,
    status: b.status || "confirmed",
    createdAt: b.createdAt || new Date().toISOString(),
  }));
};

/**
 * Cancel a booking by its MongoDB _id or bookingId.
 * Throws on failure so the caller can show the error to the user.
 */
export const cancelBooking = async (id: string): Promise<boolean> => {
  await api.put(`/bookings/${id}/cancel`);
  return true;
};
