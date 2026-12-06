// models/Chat.js (Hoặc GroupChat.js)
const mongoose = require("mongoose");

const chatGroupSchema = mongoose.Schema(
    {
        chatGroupName: { type: String, trim: true, required: true },
        chatGroupImage:{
            type: String, 
            required: true
        },
        users: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],
        groupAdmin: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        latestMessage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Message",
        },

        isGroupChat: { type: Boolean, default: true  },
        
    },
    {
        timestamps: true, 
    }
);
module.exports=mongoose.model("ChatGroup",chatGroupSchema);