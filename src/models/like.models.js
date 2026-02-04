// id string pk 
//   video objectId user
//   comment objectId comment
//   tweet objectId tweet
//   likedBy objectId user
//   createdAt date
//   updatedAt date

// likes.likedBy - users.id
// likes.video - videos.id
// likes.comment - comments.id
// likes.tweet - tweets.id
import mongoose, {Schema} from "mongoose";

const likeSchema = new Schema({
    video:{
        type: Schema.Types.ObjectId,
        ref: "Video"
    },
    comment:{
        type: Schema.Types.ObjectId,
        ref: "Comment"
    },
    tweet:{
        type: Schema.Types.ObjectId,
        ref: "Tweet"
    },
    likedBy:{
        type: Schema.Types.ObjectId,
        ref: "User"
    }
},{timestamps: true}
)

export const Like = mongoose.model("Like", likeSchema)
