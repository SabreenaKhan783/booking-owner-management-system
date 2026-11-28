import { Restaurant } from "../models/Restaurant.js";
import { Booking } from "../models/Booking.js";
import { Table } from "../models/Table.js";
import { uploadImage } from "../services/uploadService.js";
import { destroyImage, publicIdFromUrl } from "../config/cloudinary.js";

// Best-effort cleanup of every Cloudinary asset referenced by a restaurant.
const destroyRestaurantImages = async (restaurant) => {
  const ids = new Set();
  if (restaurant.imagePublicId) ids.add(restaurant.imagePublicId);
  const pid = publicIdFromUrl(restaurant.image);
  if (pid) ids.add(pid);
  for (const url of Array.isArray(restaurant.gallery) ? restaurant.gallery : []) {
    const p = publicIdFromUrl(url);
    if (p) ids.add(p);
  }
  await Promise.all([...ids].map((id) => destroyImage(id)));
};

// GET /api/owner/restaurant
export const getOwnerRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user?._id });
    if (!restaurant) {
      res.status(200).json(null);
      return;
    }
    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// POST /api/owner/restaurant
export const createOwnerRestaurant = async (req, res) => {
  try {
    const existing = await Restaurant.findOne({ owner: req.user?._id });
    if (existing) {
      res.status(400).json({ message: "You already have a restaurant registered" });
      return;
    }

    const { name, description, cuisine, priceRange, location, address, chef, tags, availableSlots, totalSeats, phone, openingTime, closingTime } = req.body;
    if (!name || !description || !cuisine || !priceRange || !location || !address || !chef) {
      res.status(400).json({ message: "Please provide all required fields" });
      return;
    }

    // Generate slug from name
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "-");
    const slugExists = await Restaurant.findOne({ slug });
    if (slugExists) {
      res.status(400).json({ message: "A restaurant with this name already exists" });
      return;
    }

    const files = req.files;
    const coverFiles = files?.image ?? [];
    const galleryFiles = files?.images ?? [];

    const galleryResults = galleryFiles.length > 0
      ? await Promise.all(galleryFiles.map((file) => uploadImage(file.buffer)))
      : [];
    const galleryUrls = galleryResults.map((r) => r.url);

    let imageUrl = typeof req.body.image === "string" ? req.body.image : "";
    let imagePublicId = "";
    if (coverFiles.length > 0) {
      const uploaded = await uploadImage(coverFiles[0].buffer);
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
    } else if (galleryUrls.length > 0) {
      imageUrl = galleryUrls[0];
    }

    if (!imageUrl && galleryUrls.length === 0) {
      res.status(400).json({ message: "Please upload a restaurant cover image or gallery images" });
      return;
    }

    // Parse tags
    const parsedTags =
      typeof tags === "string"
        ? tags.split(",").map((t) => t.trim())
        : tags || [];

    // Parse available slots
    const parsedSlots =
      typeof availableSlots === "string"
        ? availableSlots.split(",").map((s) => s.trim())
        : availableSlots || ["17:00", "18:00", "19:00", "20:00", "21:00"];

    const restaurant = await Restaurant.create({
      name,
      slug,
      description,
      cuisine,
      priceRange,
      location,
      address,
      chef,
      image: imageUrl,
      imagePublicId,
      gallery: galleryUrls.length > 0 ? galleryUrls : imageUrl ? [imageUrl] : [],
      tags: parsedTags,
      availableSlots: parsedSlots,
      totalSeats: totalSeats ? Number(totalSeats) : 20,
      phone: phone || "",
      openingTime: openingTime || "",
      closingTime: closingTime || "",
      owner: req.user?._id,
      status: "pending",
    });

    res.status(201).json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/owner/restaurant
export const updateOwnerRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user?._id });
    if (!restaurant) {
      res.status(404).json({ message: "Restaurant profile not found" });
      return;
    }

    const { name, description, cuisine, priceRange, location, address, chef, tags, availableSlots, totalSeats, phone, openingTime, closingTime } = req.body;
    if (name) restaurant.name = name;
    if (description) restaurant.description = description;
    if (cuisine) restaurant.cuisine = cuisine;
    if (priceRange) restaurant.priceRange = priceRange;
    if (location) restaurant.location = location;
    if (address) restaurant.address = address;
    if (chef) restaurant.chef = chef;
    if (totalSeats) restaurant.totalSeats = Number(totalSeats);
    if (phone !== undefined) restaurant.phone = phone;
    if (openingTime !== undefined) restaurant.openingTime = openingTime;
    if (closingTime !== undefined) restaurant.closingTime = closingTime;

    // An owner editing a rejected restaurant resubmits it for review.
    if (restaurant.status === "rejected") {
      restaurant.status = "pending";
      restaurant.rejectionReason = "";
    }

    if (tags) {
      restaurant.tags = typeof tags === "string" ? tags.split(",").map((t) => t.trim()) : tags;
    }

    if (availableSlots) {
      restaurant.availableSlots = typeof availableSlots === "string"
        ? availableSlots.split(",").map((s) => s.trim())
        : availableSlots;
    }

    const files = req.files;
    const coverFiles = files?.image ?? [];
    const galleryFiles = files?.images ?? [];

    const hasExistingImage =
      Boolean(restaurant.image) ||
      (Array.isArray(restaurant.gallery) && restaurant.gallery.length > 0);
    const willHaveImage =
      coverFiles.length > 0 ||
      galleryFiles.length > 0 ||
      (typeof req.body.image === "string" && req.body.image.trim().length > 0) ||
      hasExistingImage;

    if (!willHaveImage) {
      res.status(400).json({ message: "Please upload a restaurant cover image or gallery images" });
      return;
    }

    // Capture previous image references so replaced assets can be deleted
    // from Cloudinary after the update succeeds.
    const previousImageIds = new Set();
    if (restaurant.imagePublicId) previousImageIds.add(restaurant.imagePublicId);
    const prevPid = publicIdFromUrl(restaurant.image);
    if (prevPid) previousImageIds.add(prevPid);
    const previousGalleryIds = (Array.isArray(restaurant.gallery) ? restaurant.gallery : [])
      .map((u) => publicIdFromUrl(u))
      .filter(Boolean);

    let newCoverUrl;
    if (coverFiles.length > 0) {
      const uploaded = await uploadImage(coverFiles[0].buffer);
      newCoverUrl = uploaded.url;
      restaurant.image = newCoverUrl;
      restaurant.imagePublicId = uploaded.publicId;
    } else if (typeof req.body.image === "string" && req.body.image.trim().length > 0) {
      restaurant.image = req.body.image;
      restaurant.imagePublicId = "";
    }

    if (galleryFiles.length > 0) {
      const newGallery = await Promise.all(
        galleryFiles.map((file) => uploadImage(file.buffer))
      );
      const urls = newGallery.map((r) => r.url);
      restaurant.gallery = newCoverUrl ? [newCoverUrl, ...urls] : urls;
    }

    // Defensive: gallery must always be a clean array of URL strings,
    // otherwise Mongoose throws "Cast to [string] failed" errors.
    if (!Array.isArray(restaurant.gallery)) {
      restaurant.gallery = [];
    } else {
      restaurant.gallery = restaurant.gallery.filter(
        (u) => typeof u === "string" && u.length > 0
      );
    }
    if (restaurant.gallery.length === 0 && restaurant.image) {
      restaurant.gallery = [restaurant.image];
    }

    const updated = await restaurant.save();

    // Delete replaced Cloudinary assets (best-effort, after save succeeded).
    const keepIds = new Set([updated.imagePublicId, publicIdFromUrl(updated.image)].filter(Boolean));
    for (const url of updated.gallery || []) {
      const p = publicIdFromUrl(url);
      if (p) keepIds.add(p);
    }
    const staleIds = [...previousImageIds, ...previousGalleryIds].filter(
      (id) => id && !keepIds.has(id)
    );
    await Promise.all([...new Set(staleIds)].map((id) => destroyImage(id)));

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// GET /api/owner/bookings
export const getOwnerBookings = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");

    const restaurant = await Restaurant.findOne({ owner: req.user?._id });

    if (!restaurant) {
      res.status(404).json({ message: "Restaurant profile not found" });
      return;
    }

    const bookings = await Booking.find({ restaurant: restaurant._id })
      .populate("user", "name email phone")
      .populate("tableId", "tableNumber capacity location")
      .sort({ date: -1, time: -1 });

    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/owner/bookings/:id/status
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !["confirmed", "rejected", "cancelled", "completed"].includes(status)) {
      res.status(400).json({ message: "Please enter a valid booking status" });
      return;
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    // Verify booking belongs to the owner's restaurant
    const restaurant = await Restaurant.findById(booking.restaurant);
    if (!restaurant || restaurant.owner.toString() !== req.user?._id.toString()) {
      res.status(403).json({ message: "Not authorized to manage this booking" });
      return;
    }

    booking.status = status;
    await booking.save();
    res.json(booking);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/owner/restaurant
// Removes the owner's restaurant, its tables and bookings, and deletes every
// Cloudinary image that was uploaded for it.
export const deleteOwnerRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user?._id });
    if (!restaurant) {
      res.status(404).json({ message: "Restaurant profile not found" });
      return;
    }

    await destroyRestaurantImages(restaurant);
    await Table.deleteMany({ restaurant: restaurant._id });
    await Booking.deleteMany({ restaurant: restaurant._id });
    await restaurant.deleteOne();

    res.json({ message: "Restaurant deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};
