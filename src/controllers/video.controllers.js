import mongoose, {isValidObjectId} from "mongoose"
import { Video } from "../models/video.models.js"
import { User } from "../models/user.models.js"
import { apiError } from "../utils/apiError.js"
import { apiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { deletFromCloudinary, uploadOnCloudnary } from "../utils/cloudinary.js"

const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    //TODO: get all videos based on query, sort, pagination


    if (!query || !sortBy || !sortType || !userId) {
        throw new apiError(402,"query, sortBy, sortType, userId all of them  required.");
    }
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  // Build filter
  const filter = {};
  if (query) {
    filter.title = { $regex: query, $options: 'i' }; 
  }
  if (userId) {
    filter.owner = userId;
  }

  // Build sort
  const sort = {};
  if (sortBy) {
    sort[sortBy] = sortType === 'asc' ? 1 : -1;
  }

  // Fetch data
  const videos = await Video.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(limitNum);

  // Count total for pagination info
  const total = await Video.countDocuments(filter);

   return res.status(200)
    .json(new apiResponse(200,  videos,"Cover image updated successfully"))
})

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body
    // TODO: get video, upload to cloudinary, create video

     if (
        [title , description].some((field) => {
            field?.trim() === ""
        })
    ) {
        throw new apiError(401,"All fields are required ");
        
    }


    const video = await Video.findOne({ title });

    console.log("video : ",video);
    
    if (video) {
        throw new apiError(402,"Video already published. ");
      
    }

    const videoLocalpath = req.files?.videoFile?.[0]?.path
    const thumbnailLocalpath = req.files?.thumbnail?.[0]?.path

    if (!videoLocalpath) {
        throw new apiError(403,"Video file is missing");
      
    }
    if (!thumbnailLocalpath) {
        throw new apiError(403,"thumbnail file is missing");
      
    }

    let newvideo;
    try {
      newvideo = await uploadOnCloudnary(videoLocalpath)
    } catch (error) {
        throw new apiError(403,"failed to upload video.");
      
    }

    let thumbnail;
    try {
      thumbnail = await uploadOnCloudnary(thumbnailLocalpath)
    } catch (error) {
        throw new apiError(403,"failed to upload thumbnail.");
      
    }

    try {
      const video = await Video.create({
        title,
        description,
        videoFile:newvideo.url,
        thumbnail:thumbnail.url,
        duration:0
      })

      const createVideo = await Video.findById(video._id)

      if (!createVideo) {
        throw new apiError(403,"Something went wrong while creating new video");
        
      }

      return res
      .status(201)
      .json(new apiResponse(200, "Video published successfull"))
    } catch (error) {
      
      if (newvideo) {
        await deletFromCloudinary(newvideo.public_id)
      }
      if (thumbnail) {
        await deletFromCloudinary(thumbnail.public_id)
      }
      console.log("error :" ,error);
      
      throw new apiError(403,"Something went wrong while published a video and video were deleted.");

    }
})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
   
    //TODO: get video by id
    const video = await Video.findById(videoId);
    if (!video) {
        throw new apiError(401,"Video not found ");
    }

    return res
      .status(201)
      .json(new apiResponse(200,video, "Video successfully found"))
})

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: update video details like title, description, thumbnail
    if (!videoId) {
        throw new apiError(401,"Id is required");
      
    }
    const {title, description} = req.body

    if (!title || !description ) {
        throw new apiError(401,"title, description is required");
      
    }

    const thumbnailLocalpath = req.file?.path

     if (!thumbnailLocalpath) {
        throw new apiError(403,"thumbnail file is missing");
      
    }


     let thumbnail;
    try {
      thumbnail = await uploadOnCloudnary(thumbnailLocalpath)
    } catch (error) {
        throw new apiError(403,"failed to upload thumbnail.");
      
    }

     const video = await Video.findByIdAndUpdate(
      videoId,{
        $set:{
          title,
          description,
          thumbnail: thumbnail.url
        }
      },
      {new: true}
     )
    
     return res.status(200)
    .json(new apiResponse(200,video,"video details updated successfully"))
})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: delete video
    const video = await Video.findByIdAndDelete(videoId)

    if (!video) {
        throw new apiError(401,"video not found");
      
    }

     return res.status(200)
    .json(new apiResponse(200,video,"video deleted successfully"))

})

const togglePublishStatus = asyncHandler(async (req, res) => {
    try {
      const { videoId } = req.params
      const video = await Video.findById(videoId);
      if (!video) {
          throw new apiError(401,"video not found");      
      }
  
      const updateVideo = await Video.findByIdAndUpdate(
        videoId,{
          $set:{
            isPublished: !video.isPublished
          }
        },{new: true}
      )
       return res.status(200)
      .json(new apiResponse(200,updateVideo,"video published successfully"))
    } catch (error) {
      console.log("error: ",error);
      throw new apiError(401,"something wrong");      
      
      
    }
})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}