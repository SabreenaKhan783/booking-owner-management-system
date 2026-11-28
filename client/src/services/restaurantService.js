import api from "../lib/api";
const DEFAULT_RESTAURANT_IMAGE = "/restaurant_1.png";
export const MOCK_RESTAURANTS = [
    // 1. KFC
    {
        id: "kfc",
        name: "KFC",
        slug: "kfc",
        description: "World-famous crispy fried chicken, secret blend of 11 herbs and spices, signature buckets, zinger burgers, and comfort meals loved by millions worldwide.",
        image: "/restaurant_1.png",
        gallery: ["/restaurant_1.png", "/restaurant_2.jpg"],
        cuisine: "Fast Food",
        rating: 4.5,
        reviewCount: 520,
        priceRange: "$",
        location: "Gulshan-e-Iqbal, Karachi",
        address: "Main Boulevard, Gulshan-e-Iqbal, Karachi",
        chef: "Chef Manager",
        openingHours: "11:00 - 00:00 Daily",
        amenities: ["Drive-Through", "Delivery", "Family Seating", "Self-Service Kiosk", "Party Bundles"],
        tags: ["Fast Food", "Fried Chicken", "Burgers", "Family"],
        vibes: ["family", "friends"],
        availableSlots: ["12:00", "13:00", "18:00", "19:00", "20:00"],
        fullyBookedSlots: ["19:00"],
        totalSeats: 40,
        tables: [
            { id: "kfc1", tableNumber: "K1", capacity: 4, location: "Main Dining", features: "Family booth with high chairs available", status: "available", shape: "square", position: { x: 20, y: 25 } },
            { id: "kfc2", tableNumber: "K2", capacity: 6, location: "Main Dining", features: "Large group dining table near window", status: "available", shape: "rectangle", position: { x: 55, y: 25 } },
            { id: "kfc3", tableNumber: "K3", capacity: 2, location: "Window Side", features: "Cozy couple booth", status: "booked", shape: "circle", position: { x: 35, y: 65 } },
            { id: "kfc4", tableNumber: "K4", capacity: 4, location: "Main Dining", features: "Central seating with overhead lighting", status: "available", shape: "square", position: { x: 70, y: 65 } }
        ],
        menu: [
            { name: "Zinger Burger Combo", category: "Mains", description: "Crispy zinger patty with fries and drink", price: "$8" },
            { name: "8-Piece Hot Bucket", category: "Mains", description: "Original recipe 8-piece chicken bucket", price: "$18" },
            { name: "Colonel's Dessert Cup", category: "Desserts", description: "Creamy chocolate mousse cup", price: "$4" }
        ]
    },
    // 2. Food Fusion
    {
        id: "food-fusion",
        name: "Food Fusion",
        slug: "food-fusion",
        description: "Creative Pakistani fusion cuisine blending traditional flavors with modern techniques. Famous for desi-Chinese crossover dishes and fusion street food.",
        image: "/restaurant_2.jpg",
        gallery: ["/restaurant_2.jpg", "/restaurant_3.jpg"],
        cuisine: "Pakistani Fusion",
        rating: 4.7,
        reviewCount: 290,
        priceRange: "$$",
        location: "DHA Phase 5, Lahore",
        address: "Commercial Area, DHA Phase 5, Lahore",
        chef: "Chef Zohaib Khan",
        openingHours: "12:00 - 23:00 Daily",
        amenities: ["Live Kitchen Counter", "Fusion Tasting Menu", "Outdoor Patio", "Craft Mocktails"],
        tags: ["Fusion", "Pakistani", "Street Food", "Modern"],
        vibes: ["friends", "date-night", "family"],
        availableSlots: ["13:00", "18:00", "19:00", "20:00", "21:00"],
        fullyBookedSlots: ["20:00"],
        totalSeats: 35,
        tables: [
            { id: "ff1", tableNumber: "FF1", capacity: 4, location: "Main Dining", features: "Open kitchen counter seating", status: "available", shape: "square", position: { x: 25, y: 30 } },
            { id: "ff2", tableNumber: "FF2", capacity: 2, location: "Window Side", features: "Intimate window-side corner booth", status: "available", shape: "circle", position: { x: 60, y: 30 } },
            { id: "ff3", tableNumber: "FF3", capacity: 6, location: "Outdoor Terrace", features: "Patio seating with fairy lights", status: "available", shape: "rectangle", position: { x: 40, y: 70 } }
        ],
        menu: [
            { name: "Schezwan Karahi", category: "Mains", description: "Wok-fired chicken karahi with Schezwan twist", price: "$15" },
            { name: "Tandoori Pizza", category: "Starters", description: "Naan-based pizza with tandoori chicken and cheese", price: "$12" },
            { name: "Gulab Jamun Cheesecake", category: "Desserts", description: "Fusion dessert blending east and west", price: "$8" }
        ]
    },
    // 3. Ridan
    {
        id: "ridan",
        name: "Ridan",
        slug: "ridan",
        description: "A premium fine dining restaurant offering authentic Pakistani cuisine with elegant interiors, signature BBQ platters, and exceptional hospitality.",
        image: "/restaurant_3.jpg",
        gallery: ["/restaurant_3.jpg", "/restaurant_1.png", "/restaurant_2.jpg"],
        cuisine: "Pakistani",
        rating: 4.9,
        reviewCount: 185,
        priceRange: "$$$$",
        location: "Hyderabad, Pakistan",
        address: "Auto Bhan Road, Hyderabad, Pakistan",
        chef: "Chef Salman Qureshi",
        openingHours: "18:00 - 01:00 Daily",
        amenities: ["Family Majlis Dining", "Valet Parking", "Prayer Room", "Live Pit Cooking", "Mocktail Lounge"],
        tags: ["Fine Dining", "Pakistani", "BBQ", "Family"],
        vibes: ["family", "birthday", "business"],
        availableSlots: ["17:00", "18:00", "19:00", "20:00", "21:00", "22:00"],
        fullyBookedSlots: ["20:00"],
        totalSeats: 40,
        tables: [
            { id: "rt1", tableNumber: "R1", capacity: 4, location: "Main Dining", features: "Central dining with traditional brass lamps", status: "available", shape: "square", position: { x: 20, y: 25 } },
            { id: "rt2", tableNumber: "R2", capacity: 6, location: "Private Alcove", features: "Spacious family booth with low seating", status: "available", shape: "rectangle", position: { x: 50, y: 25 } },
            { id: "rt3", tableNumber: "R3", capacity: 8, location: "Private Alcove", features: "Royal Majlis room for large gatherings", status: "available", shape: "rectangle", position: { x: 80, y: 25 } },
            { id: "rt4", tableNumber: "R4", capacity: 2, location: "Window Side", features: "Cozy dual seating overlooking garden courtyard", status: "booked", shape: "circle", position: { x: 25, y: 65 } },
            { id: "rt5", tableNumber: "R5", capacity: 4, location: "Main Dining", features: "Beside live charcoal pit view area", status: "available", shape: "square", position: { x: 60, y: 65 } }
        ],
        menu: [
            { name: "Royal Mutton Mandi", category: "Mains", description: "Slow cooked tender mutton on aromatic basmati rice", price: "$45" },
            { name: "Reshmi Chicken Seekh Kabab", category: "Starters", description: "Melt-in-mouth chicken skewers with green cardamom", price: "$18" },
            { name: "Shahi Kheer", category: "Desserts", description: "Rice pudding topped with saffron and pistachio", price: "$12" }
        ]
    },
    // 4. SkyRoofTop
    {
        id: "skyrooftop",
        name: "SkyRoofTop",
        slug: "skyrooftop",
        description: "A stylish rooftop restaurant featuring breathtaking city views, live BBQ stations, and a contemporary Pakistani dining experience under the stars.",
        image: "/restaurant_4.png",
        gallery: ["/restaurant_4.png", "/restaurant_5.png"],
        cuisine: "Pakistani Fusion",
        rating: 4.8,
        reviewCount: 162,
        priceRange: "$$$$",
        location: "Hyderabad, Pakistan",
        address: "Latifabad Unit 7, Hyderabad, Pakistan",
        chef: "Chef Ali Hassan",
        openingHours: "18:30 - 02:00 Daily",
        amenities: ["Panoramic Skyline Views", "Live DJ", "Outdoor Heating", "Cocktail Bar", "VIP Lounge"],
        tags: ["Rooftop", "Pakistani", "Sunset Views", "Romantic", "Live Music"],
        vibes: ["sunset", "date-night", "friends"],
        availableSlots: ["18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"],
        fullyBookedSlots: ["20:00", "20:30"],
        totalSeats: 30,
        tables: [
            { id: "st1", tableNumber: "SK1", capacity: 2, location: "Rooftop Edge", features: "Edge view over city lights, romantic setting", status: "available", shape: "circle", position: { x: 15, y: 20 } },
            { id: "st2", tableNumber: "SK2", capacity: 2, location: "Rooftop Edge", features: "Prime sunset facing glass railing seat", status: "booked", shape: "circle", position: { x: 45, y: 20 } },
            { id: "st3", tableNumber: "SK3", capacity: 4, location: "Outdoor Terrace", features: "Lounge sofa around fire pit", status: "available", shape: "square", position: { x: 75, y: 20 } }
        ],
        menu: [
            { name: "BBQ Platter Royale", category: "Mains", description: "Mixed grill with seekh, chapli, and tikka", price: "$38" },
            { name: "Sunset Mocktail Tower", category: "Cocktails", description: "Three-layered signature mocktail", price: "$14" },
            { name: "Sky Dessert Trio", category: "Desserts", description: "Miniature trio of chocolate, gulab jamun, and phirni", price: "$16" }
        ]
    },
    // 5. Spice Garden
    {
        id: "spice-garden",
        name: "Spice Garden",
        slug: "spice-garden",
        description: "A modern Pakistani restaurant serving flavorful curries, BBQ platters, and freshly baked naan in a lush botanical garden setting.",
        image: "/restaurant_5.png",
        gallery: ["/restaurant_5.png", "/restaurant_6.png"],
        cuisine: "Pakistani",
        rating: 4.6,
        reviewCount: 111,
        priceRange: "$$$",
        location: "Karachi, Pakistan",
        address: "Saddar Commercial Promenade, Karachi",
        chef: "Chef Adnan Soomro",
        openingHours: "12:00 - 23:30 Daily",
        amenities: ["Botanical Garden Patio", "Craft Tea Bar", "Open Naan Bakery"],
        tags: ["Pakistani", "Karahi", "Botanical Garden", "Family"],
        vibes: ["friends", "family"],
        availableSlots: ["13:00", "14:00", "18:00", "19:30", "21:00"],
        fullyBookedSlots: [],
        totalSeats: 25,
        tables: [
            { id: "sg1", tableNumber: "S1", capacity: 4, location: "Outdoor Terrace", features: "Surrounded by vertical hanging gardens", status: "available", shape: "square", position: { x: 30, y: 30 } },
            { id: "sg2", tableNumber: "S2", capacity: 2, location: "Window Side", features: "Garden view intimate table", status: "available", shape: "circle", position: { x: 65, y: 30 } },
            { id: "sg3", tableNumber: "S3", capacity: 6, location: "Main Dining", features: "Family-style long table with naan oven view", status: "available", shape: "rectangle", position: { x: 45, y: 70 } }
        ],
        menu: [
            { name: "Butter Chicken Karahi", category: "Mains", description: "Creamy tomato-based chicken karahi", price: "$16" },
            { name: "Seekh Kabab Platter", category: "Starters", description: "Grilled beef and chicken seekh with chutneys", price: "$14" },
            { name: "Garden Fresh Kheer", category: "Desserts", description: "Rose-infused rice pudding with pistachios", price: "$6" }
        ]
    },
    // 6. Haveli Royale
    {
        id: "haveli-royale",
        name: "Haveli Royale",
        slug: "haveli-royale",
        description: "An upscale restaurant celebrating Mughlai royal heritage. Featuring marble archways, live sitar music, secret heirloom recipes, and timeless elegance.",
        image: "/restaurant_6.png",
        gallery: ["/restaurant_6.png", "/restaurant_3.jpg"],
        cuisine: "Mughlai",
        rating: 4.9,
        reviewCount: 201,
        priceRange: "$$$$",
        location: "Lahore, Pakistan",
        address: "MM Alam Road, Gulberg, Lahore",
        chef: "Chef Ahmed Raza",
        openingHours: "17:30 - 23:30 Daily",
        amenities: ["Live Sitar Performance", "Courtyard Fountain", "Royal Thali", "Attired Service"],
        tags: ["Mughlai", "Heritage", "Fine Dining", "Live Music"],
        vibes: ["family", "birthday", "business"],
        availableSlots: ["18:00", "19:30", "21:00"],
        fullyBookedSlots: [],
        totalSeats: 35,
        tables: [
            { id: "hv1", tableNumber: "H1", capacity: 4, location: "Main Dining", features: "Courtyard fountain seating under chandelier", status: "available", shape: "square", position: { x: 30, y: 30 } },
            { id: "hv2", tableNumber: "H2", capacity: 6, location: "Private Alcove", features: "Jharokha balcony overlooking live sitar", status: "available", shape: "rectangle", position: { x: 70, y: 30 } }
        ],
        menu: [
            { name: "Nalli Nihari", category: "Mains", description: "Slow-cooked bone marrow stew with naan", price: "$32" },
            { name: "Galouti Kabab", category: "Starters", description: "Melt-in-mouth minced meat patties with green chutney", price: "$16" },
            { name: "Shahi Tukray", category: "Desserts", description: "Royal bread pudding with saffron rabri", price: "$10" }
        ]
    },
    // 7. Golden Spoon
    {
        id: "golden-spoon",
        name: "Golden Spoon",
        slug: "golden-spoon",
        description: "Award-winning multi-cuisine fine dining with Pakistani, Continental, and Chinese specialties. Known for lavish buffets and regal presentation.",
        image: "/restaurant_7.png",
        gallery: ["/restaurant_7.png", "/restaurant_4.png"],
        cuisine: "Multi-Cuisine",
        rating: 4.8,
        reviewCount: 230,
        priceRange: "$$$$",
        location: "Clifton, Karachi",
        address: "Sea View Avenue, Clifton, Karachi",
        chef: "Chef Asad Abbasi",
        openingHours: "12:00 - 23:00 Daily",
        amenities: ["Grand Buffet Hall", "Live Cooking Stations", "Sommelier", "Valet Parking", "Private Dining"],
        tags: ["Fine Dining", "Multi-Cuisine", "Buffet", "Luxury"],
        vibes: ["business", "birthday", "family"],
        availableSlots: ["12:30", "18:00", "19:30", "21:00"],
        fullyBookedSlots: ["19:30"],
        totalSeats: 45,
        tables: [
            { id: "gs1", tableNumber: "GS1", capacity: 4, location: "Main Dining", features: "Central buffet-access table with golden centerpiece", status: "available", shape: "square", position: { x: 20, y: 25 } },
            { id: "gs2", tableNumber: "GS2", capacity: 2, location: "Window Side", features: "Sea view window table with candlelight", status: "available", shape: "circle", position: { x: 50, y: 25 } },
            { id: "gs3", tableNumber: "GS3", capacity: 8, location: "Private Alcove", features: "Grand private dining room for celebrations", status: "available", shape: "rectangle", position: { x: 80, y: 25 } },
            { id: "gs4", tableNumber: "GS4", capacity: 4, location: "Chef's Counter", features: "Live cooking station front-row seats", status: "booked", shape: "square", position: { x: 40, y: 65 } }
        ],
        menu: [
            { name: "Grand Buffet Spread", category: "Mains", description: "Unlimited access to 50+ dishes across cuisines", price: "$55" },
            { name: "Lobster Thermidor", category: "Mains", description: "Classic French lobster with creamy sauce", price: "$65" },
            { name: "Golden Dessert Platter", category: "Desserts", description: "Signature gold-leaf mini dessert collection", price: "$22" }
        ]
    },
    // 8. Mehfil
    {
        id: "mehfil",
        name: "Mehfil",
        slug: "mehfil",
        description: "Traditional Pakistani dhaba-style dining elevated to an art form. Authentic Lahori karahi, seekh kababs, haleem, and nihari in a cultural heritage ambiance.",
        image: "/restaurant_8.png",
        gallery: ["/restaurant_8.png", "/restaurant9.jpg"],
        cuisine: "Lahori",
        priceRange: "$$$",
        rating: 4.7,
        reviewCount: 175,
        location: "Fort Road, Lahore",
        address: "Fort Road Food Street, Lahore",
        chef: "Chef Ustad Tariq",
        openingHours: "13:00 - 01:00 Daily",
        amenities: ["Open Dhaba Kitchen", "Cultural Music Nights", "Family Halls", "Traditional Seating"],
        tags: ["Lahori", "Karahi", "Nihari", "Heritage"],
        vibes: ["family", "friends"],
        availableSlots: ["13:00", "18:00", "19:00", "20:30", "22:00"],
        fullyBookedSlots: [],
        totalSeats: 30,
        tables: [
            { id: "mf1", tableNumber: "MF1", capacity: 4, location: "Main Dining", features: "Traditional charpai-style seating area", status: "available", shape: "square", position: { x: 25, y: 30 } },
            { id: "mf2", tableNumber: "MF2", capacity: 6, location: "Private Alcove", features: "Family hall with curtained privacy", status: "available", shape: "rectangle", position: { x: 60, y: 30 } },
            { id: "mf3", tableNumber: "MF3", capacity: 2, location: "Window Side", features: "Food street view table", status: "available", shape: "circle", position: { x: 40, y: 70 } }
        ],
        menu: [
            { name: "Special Peshawari Karahi", category: "Mains", description: "Wok-fired karahi with bone-in mutton and tomatoes", price: "$22" },
            { name: "Nihari Special", category: "Mains", description: "Slow-cooked overnight beef nihari with naan", price: "$18" },
            { name: "Kheer & Jalebi Combo", category: "Desserts", description: "Traditional rice pudding with crispy jalebi", price: "$6" }
        ]
    },
    // 9. Lahore Darbar
    {
        id: "lahore-darbar",
        name: "Lahore Darbar",
        slug: "lahore-darbar",
        description: "Traditional Lahori flavors, signature karahi, BBQ, and rich desserts served in a heritage-inspired royal darbar setting with live musical evenings.",
        image: "/restaurant9.jpg",
        gallery: ["/restaurant9.jpg", "/restaurant10.jpg"],
        cuisine: "Lahori",
        priceRange: "$$$",
        rating: 4.7,
        reviewCount: 156,
        location: "Lahore, Pakistan",
        address: "Fort Road Food Street, Lahore",
        chef: "Chef Umar Farooq",
        openingHours: "17:30 - 23:30 Daily",
        amenities: ["Live Musical Evenings", "BBQ Terrace", "Royal Darbar Hall", "Valet Service"],
        tags: ["Lahori", "Karahi", "BBQ", "Royal"],
        vibes: ["family", "date-night", "friends"],
        availableSlots: ["17:30", "19:00", "20:30"],
        fullyBookedSlots: [],
        totalSeats: 30,
        tables: [
            { id: "ld1", tableNumber: "LD1", capacity: 4, location: "Main Dining", features: "Darbar-style seating with royal decor", status: "available", shape: "square", position: { x: 30, y: 30 } },
            { id: "ld2", tableNumber: "LD2", capacity: 6, location: "Outdoor Terrace", features: "BBQ terrace with live grill view", status: "available", shape: "rectangle", position: { x: 65, y: 30 } },
            { id: "ld3", tableNumber: "LD3", capacity: 2, location: "Window Side", features: "Intimate corner with stage view", status: "available", shape: "circle", position: { x: 45, y: 70 } }
        ],
        menu: [
            { name: "Lahori Fish Fry", category: "Starters", description: "Crispy golden river fish with green chutney", price: "$16" },
            { name: "Tawa Chicken Karahi", category: "Mains", description: "Iron skillet karahi with fresh tomatoes and green chili", price: "$20" },
            { name: "Gajar Ka Halwa", category: "Desserts", description: "Warm carrot pudding with vanilla ice cream", price: "$8" }
        ]
    }
];
export const getRestaurants = async (params) => {
    try {
        const res = await api.get("/restaurants", { params });
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
            return res.data.map((r) => normalizeRestaurant(r));
        }
    }
    catch (err) {
        console.warn("Backend API offline or empty, falling back to mock restaurants:", err);
    }
    let list = [...MOCK_RESTAURANTS];
    if (params?.search) {
        const q = params.search.toLowerCase();
        list = list.filter((r) => r.name.toLowerCase().includes(q) ||
            r.cuisine.toLowerCase().includes(q) ||
            r.location.toLowerCase().includes(q) ||
            r.tags.some((t) => t.toLowerCase().includes(q)));
    }
    if (params?.cuisine && params.cuisine !== "All") {
        list = list.filter((r) => r.cuisine.toLowerCase().includes(params.cuisine.toLowerCase()));
    }
    if (params?.priceRange) {
        list = list.filter((r) => r.priceRange === params.priceRange);
    }
    if (params?.rating) {
        list = list.filter((r) => r.rating >= params.rating);
    }
    if (params?.vibe) {
        list = list.filter((r) => r.vibes?.includes(params.vibe) || r.tags.some(t => t.toLowerCase().includes(params.vibe.toLowerCase())));
    }
    if (params?.location) {
        const loc = params.location.toLowerCase();
        list = list.filter((r) => r.location.toLowerCase().includes(loc));
    }
    if (params?.sort === "rating") {
        list.sort((a, b) => b.rating - a.rating);
    }
    else if (params?.sort === "price_low") {
        list.sort((a, b) => a.priceRange.length - b.priceRange.length);
    }
    else if (params?.sort === "price_high") {
        list.sort((a, b) => b.priceRange.length - a.priceRange.length);
    }
    return list;
};
export const getRestaurantBySlug = async (slug) => {
    try {
        const res = await api.get(`/restaurants/${slug}`);
        if (res.data) {
            return normalizeRestaurant(res.data);
        }
    }
    catch (err) {
        console.warn(`Backend fetch for slug ${slug} failed, using mock dataset:`, err);
    }
    const match = MOCK_RESTAURANTS.find((r) => r.slug === slug || r.id === slug);
    return match || MOCK_RESTAURANTS[0];
};
/**
 * Fetch the restaurant's real tables from MongoDB plus which ones are booked
 * for the given date/time. Returns { tables, bookedTables } where each table
 * is shaped like TableItem for the interactive floor map.
 */
export const getRestaurantTables = async (restaurantId, date, time) => {
    try {
        const res = await api.get(`/restaurants/${restaurantId}/tables`, {
            params: { date, time },
        });
        const bookedTables = res.data?.bookedTables || [];
        const dbTables = res.data?.tables || [];

        if (dbTables.length === 0) {
            return { tables: [], bookedTables };
        }

        const tables = dbTables.map((t, i) => ({
            id: t._id,
            _id: t._id,
            tableNumber: t.tableNumber,
            capacity: t.capacity,
            location: t.location || "Main Dining",
            features: t.features || "Reserved table",
            status: t.isBooked || bookedTables.includes(t.tableNumber) ? "booked" : "available",
            shape: i % 2 === 0 ? "circle" : "square",
        }));

        return { tables, bookedTables };
    }
    catch (err) {
        console.warn("Could not fetch restaurant tables:", err);
        return { tables: [], bookedTables: [] };
    }
};
/**
 * Ask the backend (via Gemini) to recommend restaurants from our own MongoDB.
 * Returns full restaurant data (reusing normalizeRestaurant) plus an AI match
 * score and reason for each pick.
 */
export const getRestaurantRecommendations = async (prefs) => {
    const res = await api.post("/restaurants/recommend", prefs);
    const list = res.data?.recommendations ?? [];
    return list.map((r) => ({
        ...normalizeRestaurant(r),
        restaurantId: r.restaurantId || String(r._id || "") || r.slug || r.id,
        score: Number(r.score) || 0,
        reason: r.reason || "",
    }));
};
function normalizeRestaurant(r) {
    const mockMatch = MOCK_RESTAURANTS.find((m) => m.slug === r.slug || m.name.toLowerCase() === r.name?.toLowerCase());
    return {
        _id: r._id,
        id: r._id || r.slug || r.name,
        name: r.name,
        slug: r.slug || r.name?.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description: r.description || mockMatch?.description || "An exceptional dining experience.",
        image: r.image || mockMatch?.image || DEFAULT_RESTAURANT_IMAGE,
        gallery: r.gallery && r.gallery.length > 0 ? r.gallery : mockMatch?.gallery || [r.image || DEFAULT_RESTAURANT_IMAGE],
        cuisine: r.cuisine || mockMatch?.cuisine || "Pakistani",
        rating: r.rating || 4.8,
        reviewCount: r.reviewCount || 150,
        priceRange: r.priceRange || "$$$$",
        location: r.location || "City Center",
        address: r.address || "Main Boulevard",
        chef: r.chef || "Executive Chef",
        openingHours: r.openingHours || "17:00 - 23:00",
        amenities: r.amenities || mockMatch?.amenities || ["Valet Parking", "Reservations Required"],
        tags: r.tags || mockMatch?.tags || ["Fine Dining", "Romantic"],
        vibes: mockMatch?.vibes || ["date-night", "family"],
        availableSlots: r.availableSlots || mockMatch?.availableSlots || ["17:00", "18:00", "19:00", "20:00", "21:00"],
        fullyBookedSlots: mockMatch?.fullyBookedSlots || ["20:00"],
        tables: r.tables || mockMatch?.tables || generateDefaultTables(r.totalSeats || 20),
        menu: mockMatch?.menu || []
    };
}
function generateDefaultTables(totalSeats) {
    const count = Math.max(6, Math.floor(totalSeats / 3));
    const locations = ["Window Side", "Main Dining", "Private Alcove", "Rooftop Edge", "Outdoor Terrace"];
    return Array.from({ length: count }, (_, i) => ({
        id: `tb-${i + 1}`,
        tableNumber: `T${i + 1}`,
        capacity: (i % 3 === 0) ? 2 : (i % 3 === 1) ? 4 : 6,
        location: locations[i % locations.length],
        features: i % 2 === 0 ? "Prime window view & romantic lighting" : "Spacious booth dining",
        status: i === 2 ? "booked" : i === 5 ? "unavailable" : "available",
        shape: i % 2 === 0 ? "circle" : "square",
        position: { x: 15 + (i % 4) * 22, y: 20 + Math.floor(i / 4) * 35 }
    }));
}
