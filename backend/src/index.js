const express=require("express");
const connectDB = require("./lib/db");
const port=3000;
const authRoute=require("./routes/authRoute")
const chatOneRoute=require("./routes/chatOneRoute")
const messageRoute=require("./routes/messageRoute")
const chatGroupRoute=require("./routes/chatGroupRoute")
const cookieParser=require("cookie-parser")
const cors = require("cors");
require("dotenv").config();
const {app,server}=require("./lib/socket");


app.use(cookieParser());
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ limit: "500mb", extended: true }));
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],
  credentials: true, 
}));
 
app.use("/api/auth",authRoute);
app.use("/api/chat-one",chatOneRoute);
app.use("/api/message",messageRoute);
app.use("/api/chat-group",chatGroupRoute);

server.listen(port,()=>{
    console.log(`Server đang chạy tại http://localhost:${port}`);
    connectDB();
})