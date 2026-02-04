import mongoose, {isValidObjectId} from "mongoose"
import {Like } from "../models/like.models.js"
import { apiError } from "../utils/apiError.js"
import { apiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const toggleVideoLike = asyncHandler(async (req, res) => {
    const {videoId} = req.params
    const userId = req.user._id
    //TODO: toggle like on video
    if (!videoId) {
        throw new apiError(401,"video Id required");
        
    }

    const existingLike = await Like.findOne({
        video: videoId,
        likedBy: userId,
    })

    if (existingLike) {
        await existingLike.deleteOne()

        return res
          .status(201)
          .json(new apiResponse(200, existingLike,"video unlike"))
    }else{
        const like = await Like.create({
      video: videoId,
      likedBy: userId,
    });

    return res
          .status(201)
          .json(new apiResponse(200, like,"video liked"))
    }
})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const {commentId} = req.params
    //TODO: toggle like on comment
    const userId = req.user._id
    
    if (!commentId) {
        throw new apiError(401,"comment Id required");
        
    }

    const existingLike = await Like.findOne({
        comment: commentId,
        likedBy: userId,
    })

    if (existingLike) {
        await existingLike.deleteOne()

        return res
          .status(201)
          .json(new apiResponse(200, existingLike,"comment unlike"))
    }else{
        const like = await Like.create({
      comment: commentId,
      likedBy: userId,
    });

    return res
          .status(201)
          .json(new apiResponse(200, like,"comment liked"))
    }

})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const {tweetId} = req.params
    //TODO: toggle like on tweet
    const userId = req.user._id
    
    if (!tweetId) {
        throw new apiError(401,"tweet Id required");
        
    }

    const existingLike = await Like.findOne({
        tweet: tweetId,
        likedBy: userId,
    })

    if (existingLike) {
        await existingLike.deleteOne()

        return res
          .status(201)
          .json(new apiResponse(200, existingLike,"tweet unlike"))
    }else{
        const like = await Like.create({
      tweet: tweetId,
      likedBy: userId,
    });

    return res
          .status(201)
          .json(new apiResponse(200, like,"tweet liked"))
    }
    
}
)

const getLikedVideos = asyncHandler(async (req, res) => {
    //TODO: get all liked videos
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}