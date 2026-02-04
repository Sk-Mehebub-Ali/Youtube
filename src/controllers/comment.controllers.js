import mongoose from "mongoose"
import {Comment} from "../models/comment.models.js"
import { apiError } from "../utils/apiError.js"
import { apiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { Video } from "../models/video.models.js"

const getVideoComments = asyncHandler(async (req, res) => {
    //TODO: get all comments for a video
    try {
        const {videoId} = req.params
        //  const { ObjectId } = mongoose.Types;
        const {page = 1, limit = 10} = req.query
        if (!videoId) {
            throw new apiError(404,"video not found");
            
        }

        let skip = (parseInt(page) - 1) * parseInt(limit);
    
        if (!mongoose.Types.ObjectId.isValid(videoId)) {
            throw new apiError(400, "Invalid video ID");
        }

        const comment = await Comment.find({ video: videoId })

        .sort({createdAt: -1})
        .skip(parseInt(skip))
        .limit(parseInt(limit))
    
        
        return res
              .status(201)
              .json(new apiResponse(200, comment,"Get all Comment successfully"))
    } catch (error) {
        throw new apiError(404,"something wrong");
        
    }

})

const addComment = asyncHandler(async (req, res) => {
    // TODO: add a comment to a video
    try {
        const {videoId} = req.params
        const { inComment, } = req.body
    
       

        
        if (!inComment || !videoId) {
            throw new apiError(403,"comment & videoId require");
            
        }
        const video = await Video.findById(videoId);
    
        if (!video) {
            throw new apiError(403,"video not found!");
            
        }
    
        const newComment = await Comment.create(
            {
                video: videoId,
                content: inComment
            }
        )
    
        return res
          .status(201)
          .json(new apiResponse(200, newComment,"Comment added successfully"))
    } catch (error) {
        
        
            throw new apiError(403,"something wrong");
        
    }
})

const updateComment = asyncHandler(async (req, res) => {
    // TODO: update a comment
   try {
     const {content} = req.body
     const {commentId} = req.params
 
     if (!content || !commentId) {
         throw new apiError(403,"comment and commentId required");
         
     }
     const comment = await Comment.findByIdAndUpdate(
         commentId,
         {
            $set:{
                 content: content
            }
         },
         {new: true}
     )
 
     return res
           .status(201)
           .json(new apiResponse(200, comment,"Comment updated successfully"))
   } catch (error) {
         throw new apiError(403,"something wrong");
    
   }

})

const deleteComment = asyncHandler(async (req, res) => {
    // TODO: delete a comment
   try {
     const {commentId} = req.params
 
     if (!commentId) {
             throw new apiError(403,"Comment Id required");
     }
 
     const comment = await Comment.findByIdAndDelete(commentId)
 
     if (!comment ) {
         throw new apiError(403,"comment not found");
         
     }
     return res
           .status(201)
           .json(new apiResponse(200, comment,"Comment deleted successfully"))
   } catch (error) {
    console.log("error:",error);
    
    throw new apiError(403,"something wrong");
    
   }
})

export {
    getVideoComments, 
    addComment, 
    updateComment,
    deleteComment
    }