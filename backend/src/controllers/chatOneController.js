const ChatOne = require("../models/ChatOne");
const Message = require("../models/Message");
const User=require("../models/User");
const { getReceiverSocketId, io } = require("../lib/socket");

const requestChatOne= async(req,res)=>{
    try {
        const user_1_id=req.user._id;
        const {id:user_2_id}=req.params;
    
        if(!user_1_id || !user_2_id){
            return res.status(400).json({message:"Cannot make ChatOne"});
        }

        const chatOneUser1=await ChatOne.findOneAndUpdate({user1:user_1_id,user2:user_2_id},{status:"pending"},{new:true}).populate("user1", "-password")
        .populate("user2", "-password");
        if(chatOneUser1){
            const socketId = getReceiverSocketId(user_2_id);
            if (socketId) {
                io.to(socketId).emit("friendRequest", {
                    _id: chatOneUser1._id,
                    status: chatOneUser1.status,
                    role:"user2",
                    userAnother:chatOneUser1.user1
                });
            }
            res.status(200).json({
                _id: chatOneUser1._id,
                status: chatOneUser1.status,
                role:"user1",
                userAnother:chatOneUser1.user2
            });
            return;
        }
        const chatOneUser2=await ChatOne.findOneAndUpdate({user1:user_2_id,user2:user_1_id},{user1:user_1_id,user2:user_2_id,status:"pending"},{new:true}).populate("user1", "-password")
        if(chatOneUser2){
            const socketId = getReceiverSocketId(user_2_id);
            if (socketId) {
                io.to(socketId).emit("friendRequest", {
                    _id: chatOneUser2._id,
                    status: chatOneUser2.status,
                    role:"user2",
                    userAnother:chatOneUser2.user1
                });
            }
            res.status(200).json({
                _id: chatOneUser2._id,
                status: chatOneUser2.status,
                role:"user1",
                userAnother:chatOneUser2.user2
            });
            return;
        }
        console.log("da chay den day");
        const newChatOne=new ChatOne({
            user1:user_1_id,
            user2:user_2_id
        })
        
        await newChatOne.save();
        const newChatOneFull = await ChatOne.findById(newChatOne._id)
        .populate("user1", "-password")
        .populate("user2", "-password");

       

        const socketId = getReceiverSocketId(user_2_id);
        if (socketId) {
            io.to(socketId).emit("friendRequest", {
                _id: newChatOneFull._id,
                status: newChatOneFull.status,
                role:"user2",
                userAnother:newChatOneFull.user1
            });
        }

        res.status(200).json({
            _id: newChatOneFull._id,
            status: newChatOneFull.status,
            role:"user1",
            userAnother:newChatOneFull.user2
        });
        return;
    } catch (error) {
        console.log("Error in requestChatOne controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
}
const checkFriend=async(req,res)=>{
    try {
        const user_1_id=req.user._id;
        const {id:user_2_id}=req.params;
    
        if(!user_1_id || !user_2_id){
            return res.status(400).json({message:"Cannot check friend"});
        }

        const chatOne = await ChatOne.findOne({
            $or:[
                {user1:user_1_id,user2:user_2_id},
                {user1:user_2_id,user2:user_1_id}
            ]
        })

        return res.status(200).json(chatOne);
        
    } catch (error) {
        console.log("Error in checkFriend controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
}
const getChatOnesUsers=async(req,res)=>{
    try {
        const userId=req.user._id;
        const chatOnes = await ChatOne.find({
            $or: [{ user1: userId }, { user2: userId }],
        })
        .populate("user1", "-password")
        .populate("user2", "-password");

        const chatOnesUsers = chatOnes.map((chatOne) => {
            const {userAnother,role} =
                chatOne.user1._id.toString() === userId.toString()
                ? {userAnother:chatOne.user2,role:"user1"}
                : {userAnother:chatOne.user1,role:"user2"};

            return {
                _id: chatOne._id,
                status: chatOne.status,
                role,
                userAnother,
            };
        });

        res.status(200).json(chatOnesUsers);
    } catch (error) {
        console.log("Error in getChatOnesUsers controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
}
const updateStatus=async(req,res)=>{
    try {
        const userId=req.user._id;
        const {chatOne_id,status}=req.body;
        if(!chatOne_id || !status){
            return res.status(400).json({message:"Not see chatOne_id or status"});
        }
        const chatOneUpdate = await ChatOne.findByIdAndUpdate(chatOne_id,{status},{new:true})
        .populate("user1", "-password")
        .populate("user2", "-password");

        const {userAnother,role} =
                chatOneUpdate.user1._id.toString() === userId.toString()
                ? {userAnother:chatOneUpdate.user2,role:"user1"}
                : {userAnother:chatOneUpdate.user1,role:"user2"};

        const socketId = getReceiverSocketId(userAnother._id);
        if (socketId) {
            io.to(socketId).emit("friendRequestResult",{
                status,
                userName:chatOneUpdate.user2.fullName,
                chatOne:{
                    _id:chatOneUpdate._id,
                    status: chatOneUpdate.status,
                    role:"user1",
                    userAnother:chatOneUpdate.user2
                }
            });
        }

        res.status(200).json({
            _id: chatOneUpdate._id,
            status: chatOneUpdate.status,
            role,
            userAnother
        });
    } catch (error) {
        console.log("Error in getChatOnesUsers controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
}
const deletedChatOne=async(req,res)=>{
    try {
    const { id } = req.params;
    
    await Message.deleteMany({chatOneId:id});
    const deleted = await ChatOne.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        message: "Không tìm thấy chatOne với id này",
      });
    }

    return res.status(200).json(deleted);
  } catch (error) {
    console.error("Lỗi khi xóa chatOne:", error);
    return res.status(500).json({
      message: "Lỗi server",
      error: error.message,
    });
  }
}
module.exports={
    requestChatOne,checkFriend,getChatOnesUsers,updateStatus,deletedChatOne
}