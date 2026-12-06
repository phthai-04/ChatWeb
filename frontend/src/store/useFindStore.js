import { create } from "zustand";
import { axiosInstanace } from "../lib/axios";
import toast from "react-hot-toast";
import { useChatOneStore } from "./useChatOneStore";

export const useFindStore=create((set,get)=>({
    isFinding:false,
    userResult:null,
    findFunction:async(email)=>{
        set({isFinding:true});
        const {checkFriend}=get();
        try {
            const res=await axiosInstanace.get(`/auth/find-user/${email}`);
            set({userResult:res.data})
            checkFriend(res.data._id);
        } catch (error) {
            console.log(error);
            toast.error(error.response.data.message);
        }finally{
            set({isFinding:false});
        }
    },
    chatOneChecked:null,
    checkFriend:async(user2Id)=>{
        try {
            const res=await axiosInstanace.get(`/chat-one/check/${user2Id}`);
            set({chatOneChecked:res.data});
        } 
        catch (error) {
            toast.error(error.response.data.message);
        }
    },
    isSendingFriendRequest:false,
    SendingFriendRequest:async(user2Id)=>{
        set({isSendingFriendRequest:true})
        const {checkFriend}=get();
        try {
            const addNewChatToRightSibar=useChatOneStore.getState().addNewChatToRightSibar;
            const res=await axiosInstanace.post(`/chat-one/new/${user2Id}`);
            addNewChatToRightSibar(res.data);
            checkFriend(user2Id);
            toast.success("Đã gửi yêu cầu kết bạn thành công")
        } catch (error) {
            toast.error(error.response.data.message);
        }finally{
            set({isSendingFriendRequest:false})
        }
    },
}))