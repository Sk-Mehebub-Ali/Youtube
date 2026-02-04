// id string pk 
//   suscriber objectId user
//   channel objectId user
//   createdAt date
//   updatedAt date

// subscriptions.suscriber - users.id
// subscriptions.channel - users.id

import mongoose, {Schema} from "mongoose";

const subscriptionSchema = new Schema({
    suscriber:{
        type: Schema.Types.ObjectId, //one who is subscribing
        ref: "User"
    },
    channel:{
        type: Schema.Types.ObjectId, // one to whom 'suscriber' is subscribing
        ref: "User"
    }
},{timestamps: true}
)

export const Subscription = mongoose.model("Subscription", subscriptionSchema)