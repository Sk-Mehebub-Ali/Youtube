// id string pk 
//   owner objectId user
//   name string
//   description string
//   video object[] videos
//   createdAt date
//   updatedAt date

import mongoose, {Schema} from "mongoose";

const PlaylistSchema = new Schema({
    name:{
        type: String,
        required: true
    },
    description:{
        type: String,
        required: true
    },
    video:[{
        type: Schema.Types.ObjectId,
        ref: "Video"
    },
   ],
   owner:{
    type: Schema.Types.ObjectId,
    ref: "User"
   }
},{timestamps: true}
)

export const Playlist = mongoose.model("Playlist", PlaylistSchema)