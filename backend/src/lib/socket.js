const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app=express();
const server=http.createServer(app);

const io=new Server(server,{
    cors:{
        origin:["http://localhost:5173"]
    }
})

function getReceiverSocketId(userId){
    return userSocketMap[userId];
}

const userSocketMap={};//{userId:socketId}
io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;

    if (userId) userSocketMap[userId] = socket.id;
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    socket.on("videoCallRequest", (data) => {
        const targetUserId = data.target;
        const socketIdTarget = getReceiverSocketId(targetUserId);
        io.to(socketIdTarget).emit("videoCallResponse", data);
    });
    socket.on("cancelCall",(data)=>{
        const socketIdTarget = getReceiverSocketId(data.target);
        io.to(socketIdTarget).emit("callerCancel", {
            begin: data.begin
        });
    })

    socket.on("call-user", (data) => {
        const socketIdTarget = getReceiverSocketId(data.target);
        io.to(socketIdTarget).emit("incoming-call", {
            begin: data.begin
        });
    });

    socket.on("accept-call", (data) => {
        const socketIdTarget = getReceiverSocketId(data.target);
        console.log("accepted", socketIdTarget);
        io.to(socketIdTarget).emit("call-accepted", data);
    });
    socket.on("reject-call", (data) => {
        const socketIdTarget = getReceiverSocketId(data.target);
        io.to(socketIdTarget).emit("call-rejected", data);
    });

    socket.on("disconnect", () => {
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });

    
    
});


module.exports={io,app,server,getReceiverSocketId};