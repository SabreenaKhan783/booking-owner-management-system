import{Request, Response} from "express";
import {Restaurant} from "../models/Restaurant.js";
import  jwt  from "jsonwebtoken";
import { User } from "../models/User.js";
import { Booking } from "../models/Booking.js";
import { Table } from "../models/Table.js";
import { Types } from "mongoose";
import { GoogleGenAI } from "@google/genai";

// Gemini instance is created lazily so a missing API key never crashes server startup.
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

//Get all resturant with search and filters
export const getRestaurants = async (req:Request, res : Response): Promise <void>=>{
    try {
        const {search,priceRange,rating,location,sort} = req.query
        //build query object
        const queryObj:any = {status:"approved"}

        if (search) {
            queryObj.$or =[
                {name :{$regex : search , $options :"i"}},
                {tags :{$regex : search , $options :"i"}},
                {location :{$regex : search , $options :"i"}},
            ]
        }

        if(priceRange){
            const prices = Array.isArray(priceRange) ? priceRange:[priceRange];
            queryObj.priceRange = {$in : prices}
        }
       if(rating){
            queryObj.rating = {$gte : parseFloat(rating as string)};
        }

          if(location){
            queryObj.location = {$regex : location as string, $options:"i"};
        }

        //sorting

        let sortOption: any = {createdAt: -1}
        if (sort === "rating") {
            sortOption= {rating: -1}
        }
           else if (sort === "price_low") {
            sortOption= {priceRange: 1}
        }
            else if (sort === "price_high") {
            sortOption= {priceRange: -1}
        }

        const restaurant = await Restaurant.find(queryObj).sort(sortOption)

        const normalizedRestaurants = restaurant.map((item) => {
            const gallery = Array.isArray(item.gallery) && item.gallery.length > 0
                ? item.gallery
                : item.image
                    ? [item.image]
                    : [];

            return {
                ...item.toObject(),
                gallery,
            };
        });

        res.json(normalizedRestaurants)
    } catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}
// Get featured and exculsive resturants
// get/api/restaurants/featured
export const getFeaturedRestaurants = async (req:Request, res : Response): Promise <void>=>{
    try {
        const featured = await Restaurant.find({
            status : "approved",
            $or: [{ featured : true}, {exclusive : true}]
        }).limit(6)

        const normalizedFeatured = featured.map((item) => {
            const gallery = Array.isArray(item.gallery) && item.gallery.length > 0
                ? item.gallery
                : item.image
                    ? [item.image]
                    : [];

            return {
                ...item.toObject(),
                gallery,
            };
        });

        res.json(normalizedFeatured)
    } catch (error) {
        console.error ("Get Featured Restaurants Error:" , error);
        res.status(400).json({message: "Server error"});
    }
}

// Get Single resturants by sulg
// get/api/restaurants/:sulg
export const getRestaurantBySlug = async (req:Request, res : Response): Promise <void>=>{
    try {
        const restaurant = await Restaurant.findOne({ slug:req.params.slug})
        if(!restaurant){
            res.status(404).json({ message:"Restaurant not found"})
            return;
        }

        if (!Array.isArray(restaurant.gallery) || restaurant.gallery.length === 0) {
            restaurant.gallery = restaurant.image ? [restaurant.image] : [];
        }
        if (restaurant.status !== "approved"){
            let isAuthorized = false ;
            if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")){
                try {
                    const token = req.headers.authorization.split(" ")[1]
                    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as{id:string};
                    const user = await User.findById (decoded.id);
                    if(user && (user.role === "admin" || (user.role === "owner" && restaurant.
                        owner.toString() === user._id.toString()))){
                        isAuthorized = true
                    }
                } catch (err) {
                    //ignore token verify errror
                }
            }
            if (!isAuthorized){
                res.status(404).json({message: "Restaurant not found or pending approval"});
                return;
            }
        }
        res.json(restaurant);
    } catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

// Get dynamic seats availablility for slots
// get/api/restaurants/:id/availability
export const getRestaurantAvailability = async (req:Request, res : Response): Promise <void>=>{
    try {
      const {date} = req.query;
      if(!date){
        res.status(400).json({ message : "please provide a date"});
        return;
      }   
      const restaurant = await Restaurant.findById(req.params.id);
      if(!restaurant){
        res.status(404).json({ message:"Restaurant not found"})
        return;
      }

      const bookingDate = new Date(date as string)
      const startOfDay = new Date(bookingDate)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(bookingDate)
      endOfDay.setHours(23, 59, 59, 999)

      //get all active booking on this date for the restaurant
      const bookings = await Booking.find({
        restaurant : restaurant._id,
        status : { $in: ["pending", "confirmed"] },
        date: { $gte: startOfDay, $lte: endOfDay }
      })

      //map slots to available capacities
      const availability = restaurant.availableSlots.map((slot)=>{
        const bookedSeats = bookings.filter((b)=>b.time === slot).reduce((sum, b)=> sum 
        + b.guests, 0)

        const totalSeats = restaurant.totalSeats || 20;
        const availableSeats = Math.max(0, totalSeats - bookedSeats)

        return{
            time : slot,
            availableSeats,
            isAvailable : availableSeats > 0
        }
      })
      res.json(availability)
    } catch (error: any) {
        console.error (error);
        res.status(400).json({message: error.message})
    }
}

// GET /api/restaurants/:id/tables?date=&time=
// Returns the list of table numbers already reserved (pending or confirmed) for the given date/time.
export const getBookedTables = async (req: Request, res: Response): Promise<void> => {
    try {
      const { date, time } = req.query;
      if (!date || !time) {
        res.status(400).json({ message: "Please provide a date and time" });
        return;
      }

      const restaurant = await Restaurant.findById(req.params.id);
      if (!restaurant) {
        res.status(404).json({ message: "Restaurant not found" });
        return;
      }

      const booked = await Booking.find({
        restaurant: restaurant._id,
        date: new Date(date as string),
        time: time as string,
        status: { $in: ["pending", "confirmed"] },
        tableNumber: { $exists: true, $nin: [null, ""] },
      }).select("tableNumber");

      const bookedTableNumbers = booked.map((b) => b.tableNumber);

      // Return the restaurant's configured tables (active only) so the
      // frontend can render the interactive floor map.
      const tables = await Table.find({
        restaurant: restaurant._id,
        isActive: true,
      }).sort({ tableNumber: 1 });

      const tablesWithStatus = tables.map((t) => ({
        ...t.toObject(),
        isBooked: bookedTableNumbers.includes(t.tableNumber),
      }));

      res.json({ tables: tablesWithStatus, bookedTables: bookedTableNumbers });
    } catch (error: any) {
      console.error(error);
      res.status(400).json({ message: error.message });
    }
}

export interface RecommendationPrefs {
  cuisine?: string;
  budget?: string;
  location?: string;
  occasion?: string;
  dietary?: string;
  preferences?: string;
}

interface GeminiScore {
  restaurantId?: string;
  score?: number;
  reason?: string;
}

// POST /api/restaurants/recommend
// Gemini picks the best restaurants ONLY from our MongoDB, then we resolve the
// chosen IDs back to the real restaurant documents before responding.
export const recommendRestaurants = async (req: Request, res: Response): Promise<void> => {
  try {
    const { cuisine, budget, location, occasion, dietary, preferences } =
      (req.body || {}) as RecommendationPrefs;

    if (!ai) {
      res.status(500).json({ error: "Gemini API key is not configured on the server" });
      return;
    }

    const restaurants = await Restaurant.find({ status: "approved" }).limit(50);

    if (restaurants.length === 0) {
      res.json({ recommendations: [] });
      return;
    }

    // Compact dataset sent to Gemini — keeps token usage low and prevents the
    // model from inventing fields that are not in our database.
    const dataset = restaurants.map((r) => ({
      id: (r._id as Types.ObjectId).toString(),
      name: r.name,
      cuisine: r.cuisine,
      priceRange: r.priceRange,
      rating: r.rating,
      location: r.location,
      tags: r.tags,
      description: r.description,
    }));

    const prompt = `You are a restaurant recommendation engine for a luxury dining reservation platform.

The ONLY restaurants available to the user are listed below. You must NEVER recommend a restaurant that is not in this list. NEVER invent names, IDs, ratings, prices, addresses, or any data.

AVAILABLE RESTAURANTS (JSON):
${JSON.stringify(dataset)}

USER PREFERENCES:
- Cuisine: ${cuisine || "Any"}
- Budget / price range: ${budget || "Any"}
- Location / city: ${location || "Any"}
- Occasion: ${occasion || "Any"}
- Dietary preference: ${dietary || "None"}
- Other preferences: ${preferences || "None"}

Select up to 3 best-matching restaurants from the AVAILABLE RESTAURANTS list. If no restaurant is a good enough match, return fewer or an empty list.

Respond with STRICT JSON ONLY, in exactly this shape (no markdown, no extra text or commentary):
{
  "recommendations": [
    { "restaurantId": "<exact id from the available list>", "score": 9, "reason": "<short specific reason>" }
  ]
}

Rules:
- "restaurantId" MUST exactly match an "id" value from the AVAILABLE RESTAURANTS list.
- "score" is an integer between 1 and 10.
- "reason" is a concise, human-friendly explanation that ties the user's preferences to the restaurant's actual attributes.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const scored = parseRecommendationJson(response.text ?? "");

    if (scored.length === 0) {
      res.json({ recommendations: [] });
      return;
    }

    const scoredIds = scored.map((s) => s.restaurantId).filter(Boolean) as string[];

    const found = await Restaurant.find({
      _id: { $in: scoredIds },
      status: "approved",
    });

    const foundMap = new Map<string, typeof found extends (infer U)[] ? U : never>(
      found.map((r) => [(r._id as Types.ObjectId).toString(), r])
    );

    const recommendations = scored
      .filter((s) => s.restaurantId && foundMap.has(s.restaurantId!))
      .slice(0, 6)
      .map((s) => {
        const r = foundMap.get(s.restaurantId!)!;
        return {
          restaurantId: (r._id as Types.ObjectId).toString(),
          slug: r.slug,
          name: r.name,
          image: r.image,
          cuisine: r.cuisine,
          rating: r.rating,
          reviewCount: r.reviewCount,
          priceRange: r.priceRange,
          location: r.location,
          address: r.address,
          tags: r.tags,
          description: r.description,
          score: Number(s.score) || 0,
          reason: s.reason || "",
        };
      });

    res.json({ recommendations });
  } catch (error: any) {
    console.error("Recommendation Error:", error);
    res.status(500).json({
      error: "Failed to generate recommendations",
      message: error instanceof Error ? error.message : String(error),
    });
  }
};

// Defensively parses Gemini's JSON output (also handles markdown-code-fenced
// responses) and normalizes it to a typed array.
function parseRecommendationJson(raw: string): GeminiScore[] {
  try {
    let text = raw.trim();
    const fenced = raw.match(/\{[\s\S]*\}/);
    if (fenced) text = fenced[0];

    const data = JSON.parse(text);
    const list = Array.isArray(data?.recommendations) ? data.recommendations : [];
    return list
      .filter((item: unknown): item is GeminiScore => Boolean(item) && typeof item === "object")
      .map((item: GeminiScore) => ({
        restaurantId: typeof item.restaurantId === "string" ? item.restaurantId : undefined,
        score: typeof item.score === "number" ? item.score : 0,
        reason: typeof item.reason === "string" ? item.reason : "",
      }));
  } catch (err) {
    console.error("Could not parse Gemini recommendation JSON:", err);
    return [];
  }
}
