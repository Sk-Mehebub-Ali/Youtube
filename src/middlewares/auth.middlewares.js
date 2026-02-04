import jwt from "jsonwebtoken"
import { User } from "../models/user.models.js"
import { apiError } from "../utils/apiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import {registerUser , loginUser , refreshAccessToken} from "../controllers/user.controllers.js"

export const verifyJWT = asyncHandler(async(req , _ , next) =>{
    const token = req.cookies.accessToken || req.header("Authorization")?.replace("Bearer" , "");

    console.log("token :",token);
    
    
    if (!token) {
        throw new apiError(401,"Unauthorized");     
    }

    try {
        const decodedToken = jwt.verify(token , process.env.ACCESS_TOKEN_SECRET)

        const user = await User.findById(decodedToken?._id).select("-password -RefressToken")

        if (!user) {
        throw new apiError(401,"Unauthorized");     
            
        }

        req.user = user
        next()
    } catch (error) {
        throw new apiError(401,error?.message || "Invalid access token");     
        
    }
})
  