import   mongoose, { isValidObjectId} from "mongoose"
import { Tweet} from "../models/tweet.models.js"
import { User} from "../models/user.models.js"
import { apiError } from "../utils/apiError.js"
import { apiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"


const createTweet = asyncHandler(async (req, res) => {
    //TODO: create tweet
    const {content} = req.body
    if (!content) {
        throw new apiError(403,"content require!");
        
    }

    const tweet = await Tweet.create({
        content: content,
        owner: req.user._id
    })

    return res
          .status(201)
          .json(new apiResponse(200, tweet,"Tweet create successfully"))
})

const getUserTweets = asyncHandler(async (req, res) => {
    // TODO: get user tweets
    const {userId} = req.params
    
    if (!userId) {
        throw new apiError(403,"userId require!");
    }

    const tweet = await Tweet.find({owner:userId})
    if (!tweet) {
        throw new apiError(403,"tweet not found !");
        
    }

    return res
          .status(201)
          .json(new apiResponse(200, tweet,"Tweet found successfully"))
})

const updateTweet = asyncHandler(async (req, res) => {
    //TODO: update tweet
    const {tweetId} = req.params
    const {content} = req.body

    if (!tweetId || !content) {
        throw new apiError(403,"tweetId & content requireD!");
    }

    const tweet = await Tweet.findByIdAndUpdate(
        tweetId,{
            $set:{
                content: content
            }
        },{new: true}
    )

    if (!tweet) {
        throw new apiError(404,"tweet not found");
        
    }

     return res
          .status(201)
          .json(new apiResponse(200, tweet,"Tweet updated successfully"))
})

const deleteTweet = asyncHandler(async (req, res) => {
    //TODO: delete tweet
    const {tweetId} = req.params
    if (!tweetId ) {
        throw new apiError(403,"tweetId requireD!");
    }

    const tweet = await Tweet.findByIdAndDelete(tweetId)

    if (!tweet) {
        throw new apiError(401,"tweet not found");
        
    }

    return res
          .status(201)
          .json(new apiResponse(200, tweet,"Tweet deleted successfully"))
})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}