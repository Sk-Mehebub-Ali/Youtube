/*
id string pk
  username string
  email string 
  fullName string
  avatar string
  coverimage string
  watchHistory object[] video
  password string
  refreshToken string
  createdAt date
  updatedAt date
*/

import mongoose, {Schema} from "mongoose";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const userSchema = new Schema(
    {
    username:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
      },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
       
       },
    fullName:{
        type: String,
        required: true,
        trim: true,
        index: true
        },
    avatar:{
        type: String,
        required: true,

    } ,
    coverimage:{
        type: String,
    } ,
    watchHistory: [
        {
            type: Schema.Types.ObjectId,
            ref: "Video"
        }
    ],
    password: {
        type: String,
        required: [true, "password is required"]
    },  
    refreshToken: {
        type:String,
    }
    },
    {
        timestamps: true
    }
)

userSchema.pre("save", async function (next) {
    console.log("🛠️ Pre-save hook running...");
    if (!this.isModified("password")) {
        return next()
    }

    this.password = await bcrypt.hash(this.password , 10)

    next();
});


userSchema.methods.isPasswordCorrect = async function
(password){

    console.log(this.password);
    
    const check = await bcrypt.compare(password, this.password)
    console.log(check);
    
   return check
}

userSchema.methods.generateAccessToken = function(){
    //short live access token
   return jwt.sign({
        _id: this._id,
        email: this.email,
        username: this.userSchema,
        fullName: this.fullName
}, process.env.ACCESS_TOKEN_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
    );
}

userSchema.methods.generateRefreshToken = function(){
    
   return jwt.sign({
        _id: this._id,
        
}, process.env.REFRESH_TOKEN_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
    );
}

// export const User = mongoose.model("User", userSchema)
export const User = mongoose.models.User || mongoose.model("User", userSchema);
