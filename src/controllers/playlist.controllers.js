import mongoose, {isValidObjectId} from "mongoose"
import { Playlist } from "../models/playlist.models.js"
import { apiError } from "../utils/apiError.js"
import { apiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import {Video} from "../models/video.models.js"


const createPlaylist = asyncHandler(async (req, res) => {
    const {name, description} = req.body

    //TODO: create playlist

    if (!name || !description) {
            throw new apiError(403,"Playlist name and description require");
        
    }

    const playlist = await Playlist.create({
        name:name ,
        description: description,
         owner: req.user._id, // assuming user is authenticated
         video: []
    })

    return res
          .status(201)
          .json(new apiResponse(200, playlist,"Playlist create successfully"))
})

const getUserPlaylists = asyncHandler(async (req, res) => {
    const {userId} = req.params
    //TODO: get user playlists
    if (!userId) {
        throw new apiError(404,"userId required");
        
    }

    const playlist = await Playlist.find({owner: userId});

    if (!playlist) {
        throw new apiError(404,"no playlist found");
        
    }

    return res
          .status(201)
          .json(new apiResponse(200, playlist,"Playlists found successfully"))
})

const getPlaylistById = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    //TODO: get playlist by id
    if (!playlistId) {
        throw new apiError(404," playlistId required");
        
    }

    const playlist = await Playlist.findById(playlistId)

    if (!playlist) {
        throw new apiError(404,"no playlist found");
        
    }

    return res
          .status(201)
          .json(new apiResponse(200, playlist,"Playlist found by playlistId successfully"))
})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params

    if (!playlistId || !videoId) {
        throw new apiError(404," playlistId & videoId required");
        
    }

    const playlist = await Playlist.findById(playlistId)

    if (!playlist) {
        throw new apiError(404,"no playlist found");
        
    }

    const getvideo = await Video.findById(videoId)

     if (!getvideo) {
        throw new apiError(404,"no video found");
        
    }


    if (playlist.video.includes(videoId)) {
        throw new apiError(404,"video already present");
        
    }


    playlist.video.push(videoId);
    await playlist.save();

    return res
          .status(201)
          .json(new apiResponse(200, playlist,"Video added successfully"))
})

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params
    // TODO: remove video from playlist


    if (!playlistId || !videoId) {
        throw new apiError(404," playlistId & videoId required");
        
    }

    const playlist = await Playlist.findById(playlistId)

    if (!playlist) {
        throw new apiError(404,"no playlist found");
        
    }

    const getvideo = await Video.findById(videoId)

     if (!getvideo) {
        throw new apiError(404,"no video found");
        
    }


    if (!playlist.video.includes(videoId)) {
        throw new apiError(404,"video not present in playlist");
        
    }

    playlist.video.pop(videoId)
    await playlist.save();

    return res
          .status(201)
          .json(new apiResponse(200, playlist,"Video removed successfully"))
})

const deletePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    // TODO: delete playlist
    if (!playlistId) {
        throw new apiError(404," playlistId  required");
     }

     const playlist = await Playlist.findByIdAndDelete(playlistId)
     
     if (!playlist) {
        throw new apiError(404," playlistId not found");
        
     }

     return res
          .status(201)
          .json(new apiResponse(200, playlist,"playlist deleted successfully"))

})

const updatePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    const {name, description} = req.body
    //TODO: update playlist

    if (!playlistId) {
        throw new apiError(404," playlistId required");
        
    }


    const updatedPlaylist = await Playlist.findByIdAndUpdate(
        playlistId,{
            $set:{
                name: name ,
                description:description
            }
        },{new:true}
    )

    if (!updatedPlaylist) {
        throw new apiError(404,"no playlist found");
        
    }

    return res
           .status(201)
           .json(new apiResponse(200, updatedPlaylist ,"playlist updated successfully"))
    
})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}