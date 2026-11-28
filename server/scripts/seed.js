import "dotenv/config";
import mongoose from "mongoose";
import dns from "dns";
import bcrypt from "bcrypt";
import { User } from "../src/models/User.js";
import { Restaurant } from "../src/models/Restaurant.js";
import { Booking } from "../src/models/Booking.js";
import { Table } from "../src/models/Table.js";

// Force Node.js to use public DNS servers to resolve MongoDB SRV records
dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);

const MONGODB_URI = process.env.MONGODB_URI || "";

// Safety guard: seeding deletes everything
if (!process.argv.includes("--force")) {
  console.log("This will DELETE all users, restaurants, tables, bookings and slot locks.");
  console.log("Run with --force to continue:  node scripts/seed.js --force");
  process.exit(0);
}

// Date helper: today + n days at midnight
const day = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d;
};

const hash = (plain) => bcrypt.hash(plain, 10);

const seedData = async () => {
  try {
    console.log("Connecting to database for seeding...");
    await mongoose.connect(MONGODB_URI);
    console.log("Database connected. Clearing existing collections...");

    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await Booking.deleteMany({});
    await Table.deleteMany({});

    // ---------------------------------------------------------------
    // USERS
    // ---------------------------------------------------------------
    console.log("Creating default users...");

    await User.create({
      name: "Sabreena Khan",
      email: "admin@gmail.com",
      password: await hash("admin123"),
      phone: "+10000000001",
      role: "admin",
    });

    const testUser = await User.create({
      name: "Sarah",
      email: "user@gmail.com",
      password: await hash("user123"),
      phone: "+10000000002",
      role: "user",
    });

    const ownerList = [
      { name: "KFC Owner", email: "kfcowner@gmail.com", pass: "kfc123", phone: "+10000000003" },
      { name: "Food Fusion Owner", email: "foodfusionowner@gmail.com", pass: "foodfusion123", phone: "+10000000004" },
      { name: "Ridan Owner", email: "ridanowner@gmail.com", pass: "ridan123", phone: "+10000000005" },
      { name: "SkyRoofTop Owner", email: "skyrooftopowner@gmail.com", pass: "skyrooftop123", phone: "+10000000006" },
      { name: "Spice Garden Owner", email: "spicegardenowner@gmail.com", pass: "spicegarden123", phone: "+10000000007" },
      { name: "Burger Lab Owner", email: "burgerlabowner@gmail.com", pass: "burgerlab123", phone: "+10000000008" },
      { name: "Pasta House Owner", email: "pastahouseowner@gmail.com", pass: "pastahouse123", phone: "+10000000009" },
    ];

    const owners = [];
    for (const o of ownerList) {
      owners.push(
        await User.create({
          name: o.name,
          email: o.email,
          password: await hash(o.pass),
          phone: o.phone,
          role: "owner",
        })
      );
    }

    // ---------------------------------------------------------------
    // RESTAURANTS
    // ---------------------------------------------------------------
    console.log("Creating restaurants...");

    const img = (v, n, ext) =>
      `https://res.cloudinary.com/opbml1wf/image/upload/${v}/restaurants-images/restaurant_${n}.${ext}`;

    const restaurantData = [
      {
        name: "KFC",
        slug: "kfc",
        description:
          "World-famous crispy fried chicken, secret blend of 11 herbs and spices, signature buckets, zinger burgers, and comfort meals loved by millions worldwide.",
        cuisine: "Fast Food",
        priceRange: "$",
        rating: 4.5,
        reviewCount: 520,
        location: "Gulshan-e-Iqbal, Karachi",
        address: "Main Boulevard, Gulshan-e-Iqbal, Karachi",
        phone: "+92 21 1111 0001",
        openingTime: "12:00",
        closingTime: "23:00",
        image: img("v1794722458", 1, "png"),
        imagePublicId: "restaurants-images/restaurant_1",
        chef: "Chef Manager",
        tags: ["Fast Food", "Fried Chicken", "Burgers", "Family"],
        availableSlots: ["12:00", "13:00", "18:00", "19:00", "20:00"],
        featured: true,
        exclusive: false,
        status: "approved",
      },
      {
        name: "Food Fusion",
        slug: "food-fusion",
        description:
          "Creative Pakistani fusion cuisine blending traditional flavors with modern techniques. Famous for desi-Chinese, Thai-Pakistani crossover dishes, and fusion street food.",
        cuisine: "Pakistani Fusion",
        priceRange: "$$",
        rating: 4.7,
        reviewCount: 290,
        location: "DHA Phase 5, Lahore",
        address: "Commercial Area, DHA Phase 5, Lahore",
        phone: "+92 42 1111 0002",
        openingTime: "12:00",
        closingTime: "23:30",
        image: img("v1794722459", 2, "jpg"),
        imagePublicId: "restaurants-images/restaurant_2",
        chef: "Chef Zohaib Khan",
        tags: ["Fusion", "Pakistani", "Street Food", "Modern"],
        availableSlots: ["13:00", "18:00", "19:00", "20:00", "21:00"],
        featured: true,
        exclusive: false,
        status: "approved",
      },
      {
        name: "Ridan",
        slug: "ridan",
        description:
          "A premium fine dining restaurant offering authentic Pakistani cuisine with elegant interiors, signature BBQ platters, and exceptional hospitality.",
        cuisine: "Pakistani",
        priceRange: "$$$$",
        rating: 4.9,
        reviewCount: 185,
        location: "Hyderabad, Pakistan",
        address: "Auto Bhan Road, Hyderabad, Pakistan",
        phone: "+92 22 1111 0003",
        openingTime: "17:00",
        closingTime: "23:59",
        image: img("v1794722460", 3, "jpg"),
        imagePublicId: "restaurants-images/restaurant_3",
        chef: "Chef Salman Qureshi",
        tags: ["Fine Dining", "Pakistani", "BBQ", "Family"],
        availableSlots: ["17:00", "18:00", "19:30", "21:00"],
        featured: true,
        exclusive: true,
        status: "approved",
      },
      {
        name: "SkyRoofTop",
        slug: "skyrooftop",
        description:
          "A stylish rooftop restaurant featuring breathtaking city views, live BBQ stations, and a contemporary Pakistani dining experience under the stars.",
        cuisine: "Pakistani Fusion",
        priceRange: "$$$$",
        rating: 4.8,
        reviewCount: 162,
        location: "Hyderabad, Pakistan",
        address: "Latifabad Unit 7, Hyderabad, Pakistan",
        phone: "+92 22 1111 0004",
        openingTime: "18:00",
        closingTime: "23:59",
        image: img("v1794722461", 4, "png"),
        imagePublicId: "restaurants-images/restaurant_4",
        chef: "Chef Ali Hassan",
        tags: ["Rooftop", "City View", "BBQ", "Luxury"],
        availableSlots: ["18:00", "19:00", "20:00", "21:30"],
        featured: true,
        exclusive: false,
        status: "approved",
      },
      {
        name: "Spice Garden",
        slug: "spice-garden",
        description:
          "A modern Pakistani restaurant serving flavorful curries, BBQ platters, and freshly baked naan in a lush botanical garden setting.",
        cuisine: "Pakistani",
        priceRange: "$$$",
        rating: 4.6,
        reviewCount: 111,
        location: "Karachi, Pakistan",
        address: "Saddar Commercial Promenade, Karachi",
        phone: "+92 21 1111 0005",
        openingTime: "12:00",
        closingTime: "23:00",
        image: img("v1794722462", 5, "png"),
        imagePublicId: "restaurants-images/restaurant_5",
        chef: "Chef Adnan Soomro",
        tags: ["Curries", "BBQ", "Modern", "Family"],
        availableSlots: ["13:00", "18:00", "19:30"],
        featured: false,
        exclusive: false,
        status: "approved",
      },
      // Pending restaurant: for the admin approval demo
      {
        name: "Burger Lab",
        slug: "burger-lab",
        description: "Gourmet smash burgers, loaded fries and thick shakes.",
        cuisine: "Fast Food",
        priceRange: "$$",
        rating: 0,
        reviewCount: 0,
        location: "Clifton, Karachi",
        address: "Block 4, Clifton, Karachi",
        phone: "+92 21 1111 0006",
        openingTime: "13:00",
        closingTime: "23:00",
        image: img("v1794722458", 1, "png"),
        imagePublicId: "restaurants-images/restaurant_1",
        chef: "Chef Bilal",
        tags: ["Burgers", "Fries"],
        availableSlots: ["18:00", "20:00"],
        featured: false,
        exclusive: false,
        status: "pending",
      },
      // Rejected restaurant: shows the rejection reason on the owner dashboard
      {
        name: "Pasta House",
        slug: "pasta-house",
        description: "Fresh Italian pasta and wood-fired pizza.",
        cuisine: "Italian",
        priceRange: "$$$",
        rating: 0,
        reviewCount: 0,
        location: "Bahadurabad, Karachi",
        address: "Shop 12, Bahadurabad, Karachi",
        phone: "+92 21 1111 0007",
        openingTime: "12:00",
        closingTime: "23:00",
        image: img("v1794722459", 2, "jpg"),
        imagePublicId: "restaurants-images/restaurant_2",
        chef: "Chef Marco",
        tags: ["Italian", "Pasta", "Pizza"],
        availableSlots: ["13:00", "19:00"],
        featured: false,
        exclusive: false,
        status: "rejected",
        rejectionReason: "Please upload a clear photo of your restaurant and add a valid phone number.",
      },
    ];

    const restaurants = restaurantData.map((rest, idx) => ({
      ...rest,
      owner: owners[idx]._id,
      totalSeats: 20 + idx * 5,
    }));

    const inserted = await Restaurant.insertMany(restaurants);
    console.log(`Inserted ${inserted.length} restaurants (5 approved, 1 pending, 1 rejected).`);

    // ---------------------------------------------------------------
    // TABLES
    // ---------------------------------------------------------------
    console.log("Creating tables...");
    const zones = ["Window Side", "Main Dining", "Private Alcove", "Rooftop Edge", "Outdoor Terrace", "Chef's Counter"];
    const tableDocs = [];

    inserted.forEach((restaurant, idx) => {
      const prefix = restaurant.slug.slice(0, 2).toUpperCase();
      const count = 4 + (idx % 3); // 4-6 tables per restaurant
      for (let i = 1; i <= count; i++) {
        tableDocs.push({
          restaurant: restaurant._id,
          tableNumber: `${prefix}${i}`,
          capacity: [2, 4, 4, 6, 8][i % 5],
          location: zones[(i + idx) % zones.length],
          features: i % 2 === 0 ? "Spacious booth dining" : "Prime window view",
          // One inactive table in KFC to show that closed tables cannot be booked
          isActive: !(idx === 0 && i === count),
        });
      }
    });

    const insertedTables = await Table.insertMany(tableDocs);
    console.log(`Inserted ${insertedTables.length} tables.`);

    // ---------------------------------------------------------------
    // BOOKINGS (relative dates, no overlapping active bookings)
    // ---------------------------------------------------------------
    console.log("Creating sample bookings...");

    const tableOf = (restaurant, n = 0) =>
      insertedTables.filter((t) => String(t.restaurant) === String(restaurant._id) && t.isActive)[n];

    // Field names must match the Booking model exactly:
    // user, restaurant, tableId, date, time, startTime, endTime, guests,
    // occasion, specialRequests, tableNumber, tableLocation, status.
    const bookingDocs = [
      { bookingId: "GR-SEED-001", user: testUser._id, restaurant: inserted[0]._id, tableId: tableOf(inserted[0], 0)._id, date: day(1), time: "19:00", startTime: "19:00", endTime: "21:00", guests: 2, status: "pending", specialRequests: "Window seat please" },
      { bookingId: "GR-SEED-002", user: testUser._id, restaurant: inserted[1]._id, tableId: tableOf(inserted[1], 0)._id, date: day(2), time: "20:00", startTime: "20:00", endTime: "22:00", guests: 2, status: "confirmed" },
      { bookingId: "GR-SEED-003", user: testUser._id, restaurant: inserted[2]._id, tableId: tableOf(inserted[2], 0)._id, date: day(-3), time: "19:30", startTime: "19:30", endTime: "21:30", guests: 2, status: "completed" },
      { bookingId: "GR-SEED-004", user: testUser._id, restaurant: inserted[3]._id, tableId: tableOf(inserted[3], 0)._id, date: day(3), time: "20:00", startTime: "20:00", endTime: "22:00", guests: 2, status: "cancelled" },
      { bookingId: "GR-SEED-005", user: testUser._id, restaurant: inserted[4]._id, tableId: tableOf(inserted[4], 0)._id, date: day(4), time: "18:00", startTime: "18:00", endTime: "20:00", guests: 2, status: "rejected" },
    ];

    await Booking.insertMany(bookingDocs);
    console.log(`Inserted ${bookingDocs.length} bookings.`);

    // ---------------------------------------------------------------
    // DEMO LOGINS
    // ---------------------------------------------------------------
    console.log("\n=== DEMO LOGINS ===");
    console.log("Admin:    admin@gmail.com / admin123");
    console.log("Customer: user@gmail.com / user123");
    ownerList.forEach((o) => console.log(`Owner:    ${o.email} / ${o.pass}`));
    console.log("===================\n");

    console.log("Seeding complete! Disconnecting...");
    await mongoose.disconnect();
    console.log("Disconnected from database.");
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seedData();
