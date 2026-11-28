import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { Restaurant } from "../models/Restaurant.js";
import { User } from "../models/User.js";
import { Booking } from "../models/Booking.js";
//Get all restaurants for admin management
//GET /api/admin/restaurants
export const getAllRestaurant = async (req: AuthRequest, res:Response)=>{
    try {
        const restaurant = await Restaurant.find({}).populate("owner","name email phone").
        sort({createdAt: -1})

        res.json(restaurant)
    }catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}
//Approve/reject a restaurant profile
//PUT/api/admin/restaurant/:id/approve
export const approveRestaurant = async (req: AuthRequest, res:Response)=>{
    try {
        const {status, reason} = req.body;
        if (!status || !["approved","rejected","pending","suspended"].includes(status)) {
            res.status(400).json({message:"Please provide a vaild approval status"})
       return;
        }

        const restaurant = await Restaurant.findById(req.params.id);
        if (!restaurant) {
            res.status(404).json({ message:"Restaurant profile not found"});
            return;
        }
         restaurant.status= status;
         restaurant.rejectionReason = status === "rejected" && reason ? String(reason).trim() : undefined;
         await restaurant.save();
         res.json(restaurant)
    }catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}
//Get system statistics
//GET/api/admin/stats
export const getAdminStats = async (req: AuthRequest, res:Response)=>{
    try {
        const totalUsers = await User.countDocuments({role:"user"})
        const totalOwners = await User.countDocuments({role:"owner"})    
        const totalBookings = await Booking.countDocuments({})
        const totalRestaurants = await Restaurant.countDocuments({})
        const pendingRestaurants = await Restaurant.countDocuments({status:"pending"})

                   //Get latest 10 bookings
                   const latestBookings = await Booking.find({}).populate("user","name email").
                   populate("restaurant","name").sort({createdAt: -1}).limit(10)
                   res.json({
                    users:{
                        totalUsers,
                        totalOwners,
                        total :totalUsers + totalOwners,
                    },
                    restaurants:{
                        total: totalRestaurants,
                        pending: pendingRestaurants,
                    },
                     bookings:{
                        total: totalBookings,
                    },
                     latestBookings
                    
                   })
    }catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

//Get all users for admin management
//GET /api/admin/users
export const getAllUsers = async (req: AuthRequest, res:Response)=>{
    try {
        const users = await User.find({}).select("-password").sort({createdAt: -1})
        res.json(users)
    }catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

//Block or unblock a user
//PUT /api/admin/users/:id/block
export const toggleUserBlock = async (req: AuthRequest, res:Response)=>{
    try {
        const { blocked } = req.body;
        if (typeof blocked !== "boolean") {
            res.status(400).json({message:"Please provide a valid blocked status"})
            return;
        }

        const target = await User.findById(req.params.id);
        if (!target) {
            res.status(404).json({ message:"User not found"});
            return;
        }
        if (target.role === "admin" || target._id.toString() === req.user?._id.toString()) {
            res.status(400).json({ message:"Admins cannot be blocked"});
            return;
        }

        target.isBlocked = blocked;
        await target.save();
        res.json(target)
    }catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

//Get all bookings for admin management
//GET /api/admin/bookings
export const getAllBookings = async (req: AuthRequest, res:Response)=>{
    try {
        const bookings = await Booking.find({})
            .populate("user","name email phone")
            .populate("restaurant","name")
            .sort({createdAt: -1})
        res.json(bookings)
    }catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}
