import { asyncHandler } from "../utils/asyncHandler.js";
import {apiError} from "../utils/apiError.js"
import {User} from "../models/user.models.js"
import {uploadOnCloudnary,deletFromCloudinary} from "../utils/cloudinary.js"
import {apiResponse} from "../utils/apiResponse.js"
import jwt from "jsonwebtoken"
import mongoose from "mongoose";


const logOutUser = asyncHandler(async(req, res) => {
    await User.findByIdAndUpdate(   
        req.user._id,
        {
            $set: {
                RefressToken: undefined
            }
        },
        {
            new: true
        }
    )

    const options ={
        httpOnly: true,
        secure: process.env.NODE_ENV  === "production",

    }

    return res
    .status(200)
    .clearCookie("AccessToken", options)
    .clearCookie("refreshToken", options)
    .json(new apiResponse(200,{}, "User logged out successfully"))
})

const generateAccessAndRefreshToken = async (userId) => {
   try {
    const user = await User.findById(userId)
 
    if (!user) {
       throw new apiError(402,"You have to Register first.");
    }
 
    const AccessToken = user.generateAccessToken()
    const RefressToken = user.generateRefreshToken()
 
    user.refreshToken = RefressToken
     await user.save({validateBeforeSave: false})
     return {AccessToken , RefressToken}
   } catch (error) {
    console.log("acc ref token error:", error);
    
    throw new apiError(402,"Something went wrong while genarating access and refresh tokens");
   }
}


const registerUser = asyncHandler(async( req, res)=>{
 const {fullName, email, username, password } = req.body


    //validation  is
    if (
        [fullName, email, username, password].some((field) => {
            field?.trim() === ""
        })
    ) {
        throw new apiError(400,"All fields are required ");
        
    }

    const existedUser = await User.findOne({
        $or: [{username}, {email}]
    })

    if (existedUser) {
        throw new apiError(409,"User with username and email already exist");
    }

    console.warn(req.files)
    const avatarLocalPath = req.files?.avatar?.[0]?.path
    const coverLocalPath = req.files?.coverImage?.[0]?.path

    if (!avatarLocalPath) {
        throw new apiError(400,"Avatar file is missing");
        
    }

    // const avatar = await uploadOnCloudnary(avatarLocalPath)
    // let coverImage = ""
    // if (coverLocalPath) {
    //     coverImage = await uploadOnCloudnary(coverLocalPath)
    // }

    let avatar;
    try {
        avatar = await uploadOnCloudnary(avatarLocalPath)
        console.log("Uploaded avatar ", avatar);
        
        
    } catch (error) {
        console.log("Error uploading avatar", error);
        throw new apiError(500,"Failed to upload avatar");
        
    }
    let coverImage;
    try {
        coverImage = await uploadOnCloudnary(coverLocalPath)
        console.log("Uploaded coverImage ", coverImage);
        
        
    } catch (error) {
        console.log("Error uploading coverImage", error);
        throw new apiError(500,"Failed to upload coverImage");
        
    }

   try {
    const user = await User.create({
         fullName,
         avatar: avatar.url,
         coverImage: coverImage?.url || "",
         email,
         password,
         username: username.toLowerCase()
     })
 
    //  await user.save();



     const createUser = await User.findById(user._id).select(
         "-password -refreshToken"
     )
 
     if (!createUser) {
         throw new apiError(500,"Something went wrong while registering a user");
     }
 
     return res
         .status(201)
         .json(new apiResponse(200, "User register successfull"));
   } catch (error) {
    
    if (avatar) {
        await deletFromCloudinary(avatar.public_id)
    }
    if (coverImage) {
        await deletFromCloudinary(coverImage.public_id)
    }
    console.log("register error: ", error);
    
    throw new apiError(410,"Something went wrong while registering a user and images were deleted");
   }

})


const loginUser = asyncHandler(async(req , res) =>{

     console.log("Incoming body:", req.body);

  if (!req.body) {
    return res.status(400).json({ error: "Request body is missing" });
  }
    
    //get data from body
    const {email, username , password} = req.body
    //validation 

 
    
    if (!email) {
        throw new apiError(402,"Email required.");
    }

    const user = await User.findOne({
        $or: [{username}, {email}]
    })

    if (!user) {
         throw new apiError(402,"User not found.");
    }

    //validate password

   const isPasswordValid = await user.isPasswordCorrect(password)        

   console.log("password:",isPasswordValid);
   
   if (!isPasswordValid) {

    throw new apiError(402,"Invalid credentials");
   }

   const {AccessToken , RefressToken} = await generateAccessAndRefreshToken(user._id)

   const longgedInUser = await User.findById(user._id)
   .select("-password -refreshToken");

   const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
   }

   return res.status(200)
   .cookie("accessToken", AccessToken , options)
   .cookie("refreshToken", RefressToken , options)
   .json(new apiResponse(200, 
    {user: longgedInUser , AccessToken , RefressToken },
     "user logged successfully"
    ))
})

const refreshAccessToken = asyncHandler(async(req , res ) =>{
    const incomingRefreshToken = req.cookies.refreshToken || 
        req.body.refreshToken;
        
        if (!incomingRefreshToken) {
          throw new apiError(401,"no Refresh token found.");
        }

        try {
          const decodedToken =  jwt.verify(
                incomingRefreshToken,
                process.env.REFRESH_TOKEN_SECRET
            )
            const user = await User.findById(decodedToken?._id)


            if (!user) {
                 throw new apiError(401,"Invalid refresh Token.");
            }
                
            
            if (incomingRefreshToken == user?.refreshToken) {
               throw new apiError(401,"no Refresh token found.");
            }
             
            const options = {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
             }
            
            const {AccessToken , RefressToken: newRefreshToken} = await generateAccessAndRefreshToken(user._id)

            return res.status(200)
            .cookie("accessToken", AccessToken , options)
            .cookie("refreshToken", newRefreshToken , options)
            .json(new apiResponse(200, 
            { AccessToken , RefressToken: newRefreshToken },
            "user logged successfully"
             ))

        } catch (error) {
            
            throw new apiError(405,"Something went wrong while refreshing access token.");
            
        }

})

const changeCurrentPassword = asyncHandler( async (req, res) =>{
    const {oldPassword, newPassword} = req.body

    console.log("oldPassword, newpassword : -" , oldPassword, newPassword);
    
    
    
    const user = await User.findById(req.user._id)
    console.log("user:- ", user);
    
    const isPasswordValid = await user.isPasswordCorrect(oldPassword)

    if (!isPasswordValid) {
       throw new apiError(402,"Invalid password");
        
    }

    User.password = newPassword

    await user.save({validateBeforeSave: false})

    return res.status(200)
    .json(new apiResponse(200, {} ,"Password change successfully"))
})


const getCurrentUser = asyncHandler( async (req, res) =>{

      return res.status(200)
    .json(new apiResponse(200, req.user,"Current user details"))
})


const updateAccountDetails = asyncHandler( async (req, res) =>{
    const {fullName , email} = req.body
    console.log("fullname, email:- ", fullName,email);
    
    if (!fullName || !email) {
       throw new apiError(402,"Full name and email required");
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                fullName,
                email: email
            }
        },
        {new:true}
    ).select("-password -RefressToken")


    console.log("user:- ",user);
    
     return res.status(200)
    .json(new apiResponse(200,user,"Account details updated successfully"))
})


const updateUserAvatar = asyncHandler( async (req, res) =>{

    const avatarLocalPath = req.file?.path
    if (!avatarLocalPath) {
       throw new apiError(401,"File is required");
        
    }

    const avatar = await uploadOnCloudnary(avatarLocalPath)

    if (!avatar.url) {
       throw new apiError(502,"Something went wrong while uploading avatar");
        
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                avatar: avatar.url
            }
        },
        {new: true}
    ).select("-password -RefressToken")

     return res.status(200)
    .json(new apiResponse(200,user,"Avatar updated successfully"))
})


const updateUserCoverImage = asyncHandler( async (req, res) =>{
    const coverLocalPath  = req.file?.path
    if (!coverLocalPath) {
       throw new apiError(404,"Cover Image required");
        
    }

    const cover = await uploadOnCloudnary(coverLocalPath)

    if (!cover) {
       throw new apiError(402,"Something went wrong while uploading cover image");
        
    }

    const user = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                cover: cover.url
            }
        },
        {new: true}
    ).select("-password -RefressToken")

     return res.status(200)
    .json(new apiResponse(200,user,"Cover image updated successfully"))
})

const getUserChannelProfile = asyncHandler(async (req, res ) =>{
    const {username} = req.params 

    if (!username?.trim()) {
       throw new apiError(401,"User Name is required");
        
    }

    const channel = await User.aggregate(
        [
            {
                $match: {
                    username: username?.toLowerCase()
                }
            },
            {
                $lookup:{
                    from: "Subscription",
                    localField: "_id",
                    foreignField: "channel",
                    as: "subscribers"
                }
            },
            {
                $lookup: {
                    from: "Subscription",
                    localField: "_id",
                    foreignField: "subscriber",
                    as: "subscriberedTo"
                }
            },
            {
                $addFields: {
                    subscribersCount: {
                        $size: "$subscribers"
                    },
                    channelSubscribedCount: {
                        $size: "$subscriberedTo"
                    },
                    isSubscribed: {
                        $cond: {
                            if: {$in: [req.user?._id, "$subscribers.subscriber"]},
                            then: true,
                            else: false
                        }
                    }
                }
            },
            {
                //Project only the necessary data
                $project: {
                    fullName: 1,
                    username: 1,
                    avatar: 1,
                    subscribersCount: 1,
                    channelSubscribedCount: 1,
                    isSubscribed: 1,
                    coverImage: 1,
                    email: 1
                }
            }
        ]
    )

    if (!channel?.length) {
       throw new apiError(401,"channel not found");
        
    }

    return res.status(200)
    .json(new apiResponse(200,channel[0],"channel profile fetched successfully"))

})

const getWatchHistory = asyncHandler(async (req, res ) =>{


    const user = await User.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.user?._id)
            }
        },
        {
            $lookup: {
                from:"videos",
                localField: "watchHistory",
                foreignField: "_id",
                as: "watchHistory",
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
                            pipeline: [{
                                $project: {
                                    fullName: 1,
                                    username: 1,
                                    avatar: 1,
                                }
                            }]
                        }
                    },
                    {
                        $addFields: {
                            owner: {
                                $first: "$owner"
                            }
                        }
                    }
                ]
            }
        }
    ])

    return res.status(200)
    .json(new apiResponse(200,user[0]?.watchHistory,"Watch history fetched successfully"))

})
export{
     registerUser ,
     loginUser , 
     refreshAccessToken,
     logOutUser,
     changeCurrentPassword,
     getCurrentUser,
     updateAccountDetails,
     updateUserAvatar,
     updateUserCoverImage,
     getUserChannelProfile,
     getWatchHistory
    

} 