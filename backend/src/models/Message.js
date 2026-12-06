const mongoose = require("mongoose");

const messageSchema=new mongoose.Schema(
    {
        chatOneId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"ChatOne" || "ChatGroup"
        },
        senderId:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true,
        },
        text:{
            type: String
        },
        media: [
            {
            url: { type: String, required: true },
            type: { 
                type: String, 
                enum: ["image", "video", "file"], 
                required: true 
            },
            filename: String,
            size: Number,        
            duration: Number,    
            }
        ],
        state:{
            type:Number,
            required:true,
            default:0
        },
        replyTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Message",
            default: null,
        },
    },
    {
        timestamps:true
    }
)
module.exports=mongoose.model("Message",messageSchema);