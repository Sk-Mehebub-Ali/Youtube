import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express()

// for middleware

app.use(  
    cors({
        origin: process.env.CORS_ORIGIN,
        credentials: true,
    })
)

//for express middle ware
 app.use(express.json({limit: "16kb"}))
 app.use(express.urlencoded({ extended: true , limit:"16kb"}))
 app.use(express.static("public"))
 app.use(cookieParser());

 //import Routes
 import healthchechRouter from "./routes/healthcheck.routes.js"
 import userRouter from "./routes/user.routes.js"
 import { errorHandler } from "./middlewares/error.middlewares.js";
import videoRouter from "./routes/video.routes.js"
import commentRouter from "./routes/comment.routes.js"
import playlistRouter from "./routes/playlist.routes.js"
import tweetRouter from "./routes/tweet.routes.js"
import likeRouter from "./routes/like.routes.js"

 //routes
 app.use("/api/v1/healthcheck", healthchechRouter)
 app.use("/api/v1/users", userRouter)
 app.use("/api/v1/video", videoRouter)
 app.use("/api/v1/comment",commentRouter)
 app.use("/api/v1/playlist", playlistRouter)
 app.use("/api/v1/tweet", tweetRouter)
 app.use("/api/v1/like",likeRouter)
// export{ app }
// app.use(errorHandler)
export default app;