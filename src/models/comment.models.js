//   id string pk 
//   video objectId videos
//   owner objectId user
//   content string
//   createdAt date
//   updatedAt date

// comments.owner - users.id
// comments.video - videos.id


import mongoose, {Schema} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const commentSchema = new Schema({
    video:{
        type: Schema.Types.ObjectId,
        ref: "Video"
    },
    owner:{
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    content:{
        type: String,
        required: true,
        index: true
    }

},{timestamps: true}
) 

commentSchema.plugin(mongooseAggregatePaginate)
export const Comment = mongoose.model("Comment", commentSchema)

