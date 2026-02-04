import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/index.js";
import { healthcheck } from "./controllers/healthcheck.controllers.js";


dotenv.config({
    path: "./.env",
})




// const PORT = process.env.PORT || 8000  

const PORT = Number(process.env.PORT) || 8000;

console.log("PORT is:", PORT);
console.log("Type of PORT:", typeof PORT);




connectDB()
.then(()=>{
    app.listen(PORT, () => {
    console.log(`hey, Server is listening on ${PORT}`);
    
})
})
.catch((err) =>{
    console.log("MongoDB connection error", err);
    
})
