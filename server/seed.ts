import "dotenv/config"
import mongoose from "mongoose";
import dns from "dns";
import bcrypt from 'bcrypt';
import { User } from "./models/User.js";
import { Restaurant } from "./models/Restaurant.js";
import { Booking } from "./models/Booking.js";

// Force Node.js to use public DNS servers to resolve MongoDB SRV records
dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);

const MONGODB_URI = process.env.MONGODB_URI || "";


const saeedData = async () => {
  try {
    console.log("Connecting to database for seeding...");

    await mongoose.connect(MONGODB_URI)
    console.log("Database connected. Clearing existing collections...")

    await User.deleteMany({})
    await Restaurant.deleteMany({})
    await Booking.deleteMany({})

    console.log("Creating default users..")
    const salt = await bcrypt.genSalt(10);
    const adminPassword     = await bcrypt.hash("admin123", salt)
    const userPassword      = await bcrypt.hash("user123", salt)

    // Owner passwords: {restaurant}123
    const passKFC          = await bcrypt.hash("kfc123", salt)
    const passFoodFusion   = await bcrypt.hash("foodfusion123", salt)
    const passRidan        = await bcrypt.hash("ridan123", salt)
    const passSkyRoofTop   = await bcrypt.hash("skyrooftop123", salt)
    const passSpiceGarden  = await bcrypt.hash("spicegarden123", salt)
    const passHaveliRoyale = await bcrypt.hash("haveliroyale123", salt)
    const passGoldenSpoon  = await bcrypt.hash("goldenspoon123", salt)
    const passMehfil       = await bcrypt.hash("mehfil123", salt)
    const passLahoreDarbar = await bcrypt.hash("lahoredarbar123", salt)

    // Admin
    const adminUser = await User.create({
      name: "Alex Mercer",
      email: "admin@example.com",
      password: adminPassword,
      phone: "+10000000001",
      role: "admin",
    })

    // Test User
    const testUser = await User.create({
      name: "Sarah",
      email: "user@example.com",
      password: userPassword,
      phone: "+10000000002",
      role: "user",
    })

    // 9 Owners — email = {restaurant}owner@gmail.com  password = {restaurant}123
    const OwnerUser1 = await User.create({
      name: "KFC Owner",
      email: "kfcowner@gmail.com",
      password: passKFC,
      phone: "+10000000003",
      role: "owner",
    })
    const OwnerUser2 = await User.create({
      name: "Food Fusion Owner",
      email: "foodfusionowner@gmail.com",
      password: passFoodFusion,
      phone: "+10000000004",
      role: "owner",
    })
    const OwnerUser3 = await User.create({
      name: "Ridan Owner",
      email: "ridanowner@gmail.com",
      password: passRidan,
      phone: "+10000000005",
      role: "owner",
    })
    const OwnerUser4 = await User.create({
      name: "SkyRoofTop Owner",
      email: "skyrooftopowner@gmail.com",
      password: passSkyRoofTop,
      phone: "+10000000006",
      role: "owner",
    })
    const OwnerUser5 = await User.create({
      name: "Spice Garden Owner",
      email: "spicegardenowner@gmail.com",
      password: passSpiceGarden,
      phone: "+10000000007",
      role: "owner",
    })
    const OwnerUser6 = await User.create({
      name: "Haveli Royale Owner",
      email: "haveliroyaleowner@gmail.com",
      password: passHaveliRoyale,
      phone: "+10000000008",
      role: "owner",
    })
    const OwnerUser7 = await User.create({
      name: "Golden Spoon Owner",
      email: "goldenspoonowner@gmail.com",
      password: passGoldenSpoon,
      phone: "+10000000009",
      role: "owner",
    })
    const OwnerUser8 = await User.create({
      name: "Mehfil Owner",
      email: "mehfilowner@gmail.com",
      password: passMehfil,
      phone: "+10000000010",
      role: "owner",
    })
    const OwnerUser9 = await User.create({
      name: "Lahore Darbar Owner",
      email: "lahoredarbarowner@gmail.com",
      password: passLahoreDarbar,
      phone: "+10000000011",
      role: "owner",
    })

    console.log("Creating 9 restaurants...")

    const restaurantData = [
      // 1. KFC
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
        image: "/restaurant_1.png",
        chef: "Chef Manager",
        tags: ["Fast Food", "Fried Chicken", "Burgers", "Family"],
        availableSlots: ["12:00", "13:00", "18:00", "19:00", "20:00"],
        featured: true,
        exclusive: false,
      },
      // 2. Food Fusion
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
        image: "/restaurant_2.jpg",
        chef: "Chef Zohaib Khan",
        tags: ["Fusion", "Pakistani", "Street Food", "Modern"],
        availableSlots: ["13:00", "18:00", "19:00", "20:00", "21:00"],
        featured: true,
        exclusive: false,
      },
      // 3. Ridan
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
        image: "/restaurant_3.jpg",
        chef: "Chef Salman Qureshi",
        tags: ["Fine Dining", "Pakistani", "BBQ", "Family"],
        availableSlots: ["17:00", "18:00", "19:30", "21:00"],
        featured: true,
        exclusive: true,
      },
      // 4. SkyRoofTop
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
        image: "/restaurant_4.png",
        chef: "Chef Ali Hassan",
        tags: ["Rooftop", "City View", "BBQ", "Luxury"],
        availableSlots: ["18:00", "19:00", "20:00", "21:30"],
        featured: true,
        exclusive: false,
      },
      // 5. Spice Garden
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
        image: "/restaurant_5.png",
        chef: "Chef Adnan Soomro",
        tags: ["Curries", "BBQ", "Modern", "Family"],
        availableSlots: ["13:00", "18:00", "19:30"],
        featured: false,
        exclusive: false,
      },
      // 6. Haveli Royale
      {
        name: "Haveli Royale",
        slug: "haveli-royale",
        description:
          "An upscale restaurant celebrating Mughlai royal heritage. Featuring marble archways, live sitar music, secret heirloom recipes, and timeless elegance.",
        cuisine: "Mughlai",
        priceRange: "$$$$",
        rating: 4.9,
        reviewCount: 201,
        location: "Lahore, Pakistan",
        address: "MM Alam Road, Gulberg, Lahore",
        image: "/restaurant_6.png",
        chef: "Chef Ahmed Raza",
        tags: ["Mughlai", "Heritage", "Fine Dining", "Live Music"],
        availableSlots: ["18:00", "19:30", "21:00"],
        featured: true,
        exclusive: true,
      },
      // 7. Golden Spoon
      {
        name: "Golden Spoon",
        slug: "golden-spoon",
        description:
          "Award-winning multi-cuisine fine dining with Pakistani, Continental, and Chinese specialties. Known for lavish buffets, live cooking stations, and regal presentation.",
        cuisine: "Multi-Cuisine",
        priceRange: "$$$$",
        rating: 4.8,
        reviewCount: 230,
        location: "Clifton, Karachi",
        address: "Sea View Avenue, Clifton, Karachi",
        image: "/restaurant_7.png",
        chef: "Chef Asad Abbasi",
        tags: ["Fine Dining", "Multi-Cuisine", "Buffet", "Luxury"],
        availableSlots: ["12:30", "18:00", "19:30", "21:00"],
        featured: true,
        exclusive: false,
      },
      // 8. Mehfil
      {
        name: "Mehfil",
        slug: "mehfil",
        description:
          "Traditional Pakistani dhaba-style dining elevated to an art form. Authentic Lahori karahi, seekh kababs, haleem, and nihari in a cultural heritage ambiance.",
        cuisine: "Lahori",
        priceRange: "$$$",
        rating: 4.7,
        reviewCount: 175,
        location: "Fort Road, Lahore",
        address: "Fort Road Food Street, Lahore",
        image: "/restaurant_8.png",
        chef: "Chef Ustad Tariq",
        tags: ["Lahori", "Karahi", "Nihari", "Heritage"],
        availableSlots: ["13:00", "18:00", "19:00", "20:30", "22:00"],
        featured: false,
        exclusive: false,
      },
      // 9. Lahore Darbar
      {
        name: "Lahore Darbar",
        slug: "lahore-darbar",
        description:
          "Traditional Lahori flavors, signature karahi, BBQ, and rich desserts served in a heritage-inspired royal darbar setting with live musical evenings.",
        cuisine: "Lahori",
        priceRange: "$$$",
        rating: 4.7,
        reviewCount: 156,
        location: "Lahore, Pakistan",
        address: "Fort Road Food Street, Lahore",
        image: "/restaurant9.jpg",
        chef: "Chef Umar Farooq",
        tags: ["Lahori", "Karahi", "BBQ", "Royal"],
        availableSlots: ["17:30", "19:00", "20:30"],
        featured: true,
        exclusive: false,
      },
    ];

    console.log("Inserting restaurants...")

    const owners = [
      OwnerUser1,   // KFC
      OwnerUser2,   // Food Fusion
      OwnerUser3,   // Ridan
      OwnerUser4,   // SkyRoofTop
      OwnerUser5,   // Spice Garden
      OwnerUser6,   // Haveli Royale
      OwnerUser7,   // Golden Spoon
      OwnerUser8,   // Mehfil
      OwnerUser9,   // Lahore Darbar
    ];

    const updatedRestaurantsData = restaurantData.map((rest, idx) => {
      return {
        ...rest,
        owner: owners[idx]._id,
        status: "approved",
        totalSeats: 20 + idx * 5,
      }
    })
    await Restaurant.insertMany(updatedRestaurantsData)
    console.log("Seeding complete! Disconnecting...")

    await mongoose.disconnect()
    console.log("Disconnected from database.")

  } catch (error: any) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}
saeedData()
