import { create } from "zustand";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore";
import { useChatOneStore } from "./useChatOneStore";


export const useCallVideoStore = create((set, get) => ({

    call:false,
    setCall:(value)=>{
        set({call:value});
    },
    isAcceptCall:false,
    setIsAcceptCallFalse:()=>{
        set({isAcceptCall:false});
    },
    
    userCallYou:null,
    setUserCallYouNull:()=>{
        set({userCallYou:null})
    },
    wanaCall:(authUser,chatOneSelected,socket)=>{
        socket.emit("call-user", {
            target: chatOneSelected.userAnother._id,
            begin: {
                _id:authUser._id,
                fullName:authUser.fullName,
                avatar:authUser.avatar
            }
        });
    },
    acceptCall:(authUser,socket)=>{
        set({isAcceptCall:true});
        const userCallYou=get().userCallYou;
        console.log("userCallYou._id:",userCallYou._id);
        if(!socket){console.log("socket null");}
        socket.emit("accept-call", {
            target: userCallYou._id,
            begin: authUser._id
        });
    },
    rejectedCall:(authUser,socket)=>{
        const userCallYou=get().userCallYou;
        if(!socket){console.log("socket null");}
        socket.emit("reject-call", {
            target: userCallYou._id,
            begin: authUser._id
        });
        set({isAcceptCall:false});
        set({userCallYou:null});
        set({inACall:false});
    },
    catchCallComing:(socket)=>{
        socket.on("incoming-call",(data)=>{
            set({inACall:true});
            let userCallYou=data.begin;
            console.log(userCallYou);
            if(!userCallYou){
                console.log("Cuộc gọi không xác định");
                return;
            }
            set({userCallYou});
        })
    },
    catchCallerCancel:(socket)=>{
        socket.on("callerCancel",(data)=>{
            const userCallYou=get().userCallYou;
            if(!userCallYou){
                console.log("Cuộc gọi không xác định");
                return;
            }
            if(userCallYou._id==data.begin){
                set({userCallYou:null});
            }
        })
    },

}));