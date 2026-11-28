
import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { Restaurant } from "../models/Restaurant.js";
import { Booking } from "../models/Booking.js";
import { Table } from "../models/Table.js";
import { uploadToCloudinary } from "../config/cloudinary.js";
//get owner's restaurant
//get /api/owner/restaurant
export const getOwnerRestaurant = async(req: AuthRequest , res:Response): Promise<void>=>{
    try {
        const restaurant = await Restaurant.findOne({owner: req.user?._id})
            if (!restaurant) {
                res.status(200).json(null);
                return;
            }
        res.json(restaurant)
    } catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

//create owner's restaurant (submitted to pending)
//post /api/owner/restaurant
export const createOwnerRestaurant = async(req: AuthRequest , res:Response): Promise<void>=>{
      try {
        const existing = await Restaurant.findOne({owner: req.user?._id});
            if (existing) {
                res.status(400).json({message:"You already have a restaurant registered"});
                return;
            }
        const {name , description,cuisine,priceRange , location ,address,chef, tags ,availableSlots , totalSeats}= req.body;
        if(!name || !description || !cuisine || !priceRange || !location || !address || !chef){
            res.status(400).json({message:"Please provide all required fields"})
            return;
    } 
    //Gernerate slug from name
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace (/(^-|-$) +/g,"-");
            const sulgExists = await Restaurant.findOne({slug});
              if (sulgExists) {
                res.status(400).json({message:"A restaurant with this name already exists"});
                return;
            }

            const files = (req as any).files as
                | { image?: any[]; images?: any[] }
                | undefined;
            const coverFiles = files?.image ?? [];
            const galleryFiles = files?.images ?? [];

            const galleryUrls = galleryFiles.length > 0
                ? await Promise.all(galleryFiles.map((file: any) => uploadToCloudinary(file.buffer, "QuickDine")))
                : [];

            let imageUrl = typeof req.body.image === "string" ? req.body.image : "";
            if (coverFiles.length > 0) {
                imageUrl = await uploadToCloudinary(coverFiles[0].buffer, "QuickDine");
            } else if (galleryUrls.length > 0) {
                imageUrl = galleryUrls[0];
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
    : availableSlots || [
        "17:00",
        "18:00",
        "19:00",
        "20:00",
        "21:00",
      ];
            const restaurant = await Restaurant.create({
                name,
                slug,
                description,
                cuisine,
                priceRange,
                location,
                address,
                chef,
                image : imageUrl,
                gallery: galleryUrls.length > 0 ? galleryUrls : imageUrl ? [imageUrl] : [],
                tags:parsedTags,
                availableSlots : parsedSlots,
                totalSeats : totalSeats ? Number(totalSeats) : 20,
                owner : req.user?._id,
                status: "pending"
            })
                res.status(201).json(restaurant)
        } catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}
// GET update owners restaurant 
//PUT /api/owner/restaurant
export const updateOwnerRestaurant = async(req: AuthRequest , res:Response): Promise<void>=>{
    try {
        const restaurant = await Restaurant.findOne({owner: req.user?._id})
        if (!restaurant) {
            res.status(404).json({ message :"Restaurant profile not found"})
            return;
        }
                const {name , description,cuisine,priceRange , location ,address,chef, tags ,availableSlots , totalSeats}= req.body;
                if(name) restaurant.name = name;
                if(description) restaurant.description = description;
                 if(cuisine) restaurant.cuisine = cuisine;
                if(priceRange) restaurant.priceRange = priceRange;
                if(location) restaurant.location = location;
                if(address) restaurant.address = address;
                if(chef) restaurant.chef = chef;
                if(tags) restaurant.tags = tags;
                if(availableSlots) restaurant.availableSlots = availableSlots;
                if(totalSeats) restaurant.totalSeats = totalSeats;

                if (tags) {
                    restaurant.tags = typeof tags === "string" ? tags.split(",").map((t)=> t.trim()):tags;
                }

                if (availableSlots){
                    restaurant.availableSlots = typeof availableSlots === "string" ? availableSlots.split(",").map((s)=> s.trim()):
                    availableSlots;
                }

                const files = (req as any).files as
                    | { image?: any[]; images?: any[] }
                    | undefined;
                const coverFiles = files?.image ?? [];
                const galleryFiles = files?.images ?? [];

                let newCoverUrl: string | undefined;
                if (coverFiles.length > 0) {
                    newCoverUrl = await uploadToCloudinary(coverFiles[0].buffer, "QuickDine");
                    restaurant.image = newCoverUrl;
                } else if (
                    typeof req.body.image === "string" &&
                    req.body.image.trim().length > 0
                ) {
                    restaurant.image = req.body.image;
                }

                if (galleryFiles.length > 0) {
                    const newGallery = await Promise.all(
                        galleryFiles.map((file: any) => uploadToCloudinary(file.buffer, "QuickDine"))
                    );
                    restaurant.gallery = newCoverUrl
                        ? [newCoverUrl, ...newGallery]
                        : newGallery;
                }

                // Defensive: gallery must always be a clean array of URL strings,
                // otherwise Mongoose throws "Cast to [string] failed" errors.
                if (!Array.isArray(restaurant.gallery)) {
                    restaurant.gallery = [];
                } else {
                    restaurant.gallery = restaurant.gallery.filter(
                        (u: any) => typeof u === "string" && u.length > 0
                    );
                }
                if (restaurant.gallery.length === 0 && restaurant.image) {
                    restaurant.gallery = [restaurant.image];
                }
              
    const updated = await restaurant.save();
    res.json(updated);
    } 
  
    catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

//update owners bookings 
//PUT /api/owner/bookings/:id/status
export const getOwnerBookings = async(req: AuthRequest , res:Response): Promise<void>=>{
    try {
    // Prevent browser from serving stale cached bookings
    res.set("Cache-Control", "no-store");

    const restaurant = await Restaurant.findOne({ owner: req.user?._id});
    
    if (!restaurant) {
        res.status(404).json({ message: "Restaurant profile not found"});
        return;
    }

    const bookings = await Booking.find({restaurant: restaurant._id}).populate("user",
        "name email phone").sort({date: -1, time: -1})
     res.json(bookings)
    
    } catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}
//update status of a booking
//PU/api/owner/bookings/:id/status
export const updateBookingStatus = async(req: AuthRequest , res:Response): Promise<void>=>{
    try {
   const { status} = req.body;
   if(!status|| !["confirmed","cancelled","completed"].includes(status)){
    res.status(400).json({ message:"Please enter a vaild booking status"})
    return;
   }
      const booking = await Booking.findById(req.params.id)
   if(!booking){
    res.status(404).json({ message:"Booking not found"})
    return;
   }

   // verify booking belongs to the owner's restaurant
      const restaurant = await Restaurant.findById(booking.restaurant)
   if(!restaurant || restaurant.owner.toString() !== req.user?._id.toString()){
    res.status(401).json({ message:"Not authorized to mange this booking"})
    return;
   }
  booking.status = status;
  await booking.save();
  res.json(booking);
    } catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

// Helper: resolve the restaurant owned by the current user
const getOwnedRestaurant = async (req: AuthRequest) => {
    return Restaurant.findOne({ owner: req.user?._id });
};

//get owner's tables
//GET /api/owner/tables
export const getOwnerTables = async(req: AuthRequest , res:Response): Promise<void>=>{
    try {
        const restaurant = await getOwnedRestaurant(req);
        if (!restaurant) {
            res.status(404).json({ message: "Restaurant profile not found"});
            return;
        }
        const tables = await Table.find({ restaurant: restaurant._id }).sort({ tableNumber: 1 });
        res.json(tables);
    } catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

//create a table for owner's restaurant
//POST /api/owner/tables
export const createOwnerTable = async(req: AuthRequest , res:Response): Promise<void>=>{
    try {
        const restaurant = await getOwnedRestaurant(req);
        if (!restaurant) {
            res.status(404).json({ message: "Restaurant profile not found"});
            return;
        }
        const { tableNumber, capacity, location, features, isActive } = req.body;
        if (!tableNumber || !capacity) {
            res.status(400).json({ message: "Please provide table number and capacity"});
            return;
        }
        const table = await Table.create({
            restaurant: restaurant._id,
            tableNumber: String(tableNumber).trim(),
            capacity: Number(capacity),
            location: location || "Main Dining",
            features: features || "",
            isActive: isActive !== undefined ? Boolean(isActive) : true,
        });
        res.status(201).json(table);
    } catch (error: any) {
        if (error?.code === 11000) {
            res.status(409).json({ message: "A table with this number already exists"});
            return;
        }
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

//update a table (including isActive toggle)
//PUT /api/owner/tables/:id
export const updateOwnerTable = async(req: AuthRequest , res:Response): Promise<void>=>{
    try {
        const restaurant = await getOwnedRestaurant(req);
        if (!restaurant) {
            res.status(404).json({ message: "Restaurant profile not found"});
            return;
        }
        const table = await Table.findOne({ _id: req.params.id, restaurant: restaurant._id });
        if (!table) {
            res.status(404).json({ message: "Table not found"});
            return;
        }
        const { tableNumber, capacity, location, features, isActive } = req.body;
        if (tableNumber !== undefined) table.tableNumber = String(tableNumber).trim();
        if (capacity !== undefined) table.capacity = Number(capacity);
        if (location !== undefined) table.location = location;
        if (features !== undefined) table.features = features;
        if (isActive !== undefined) table.isActive = Boolean(isActive);
        await table.save();
        res.json(table);
    } catch (error: any) {
        if (error?.code === 11000) {
            res.status(409).json({ message: "A table with this number already exists"});
            return;
        }
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

//delete a table
//DELETE /api/owner/tables/:id
export const deleteOwnerTable = async(req: AuthRequest , res:Response): Promise<void>=>{
    try {
        const restaurant = await getOwnedRestaurant(req);
        if (!restaurant) {
            res.status(404).json({ message: "Restaurant profile not found"});
            return;
        }
        const table = await Table.findOneAndDelete({ _id: req.params.id, restaurant: restaurant._id });
        if (!table) {
            res.status(404).json({ message: "Table not found"});
            return;
        }
        res.json({ message: "Table deleted" });
    } catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}