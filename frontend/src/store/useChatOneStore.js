import {create} from "zustand";
import { axiosInstanace } from "../lib/axios";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore";
import { useChatGroupStore } from "./useChatGroupStore";

export const useChatOneStore=create((set,get)=>({
    chatOneSelected:null,
    isGettingData:false,
    rightSibarData:[],
    messageChatOne:[],
    isLoadingMessageData:false,
    dataFriends:[],
    dataFriendsUpdate:[],
    addNewChatToRightSibar: (newChat) => {
        const { rightSibarData } = get();
        if (rightSibarData) {
            const exist=rightSibarData.some((item)=>item._id===newChat._id)
            if(exist){
                set({rightSibarData:rightSibarData.map((rSI)=>(rSI._id===newChat._id)?{...rSI,...newChat}:rSI)});
                return;
            }
            set({ rightSibarData: [newChat, ...rightSibarData] });
        } else {
            set({ rightSibarData: [newChat] });
        }
    },

    getDataForCreateGroup:()=>{
        try {
            const data=get().rightSibarData;
            if(data.legth===0) return [];
            const dataFriends=data.filter(chat => 
                !chat.isGroupChat && chat.status === 'accepted'
            ).map(chat=>chat.userAnother);
            console.log(dataFriends);
            set({dataFriends});
        } catch (error) {
            console.log("getDataForCreateGroup err",error);
        }
    },
    getDataForUpdateGroup:(userInGroup)=>{
        try {
            const data=get().rightSibarData;
            if(data.legth===0) return [];
            const dataFriendsUpdate=data.filter(chat => 
                !chat.isGroupChat && chat.status === 'accepted' && !userInGroup.includes(chat.userAnother._id)
            ).map(chat=>chat.userAnother);
            set({dataFriendsUpdate});
        } catch (error) {
            console.log("getDataForUpdateGroup err",error);
        }
    },
    getDataForRightSibar:async()=>{
        set({isGettingData:true});
        try {
            // Lấy ChatOne (đã có)
            const chatOneRes = await axiosInstanace.get("/chat-one/chatones-users");
            const chatOnes = chatOneRes.data;

            // Lấy ChatGroup (mới)
            const groupChatRes = await axiosInstanace.get("/chat-group");
            const groupChats = groupChatRes.data;
            
            // Gộp và sắp xếp theo updatedAt
            const allChats = [...chatOnes, ...groupChats];
            allChats.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
            console.log("allChats",allChats);
            set({rightSibarData: allChats});

            // Đồng bộ dữ liệu nhóm vào useChatGroupStore
            // useChatGroupStore.getState().setGroupChats(groupChats);

        } catch (error) {
            console.log("useChatOneStore error");
            console.log(error);
            toast.error(error.response?.data?.message || "Lỗi khi tải dữ liệu.");
        } finally{
            set({isGettingData:false});
        }
    },
    setRightSibarData:(data)=>{
        set({rightSibarData:data})
    },
    setChatOneSelected:(chat)=>{
        console.log("chatSelected",chat);
        set({chatOneSelected:chat});
    },
    getMessageForChatOne:async(chatOneId)=>{
        set({isLoadingMessageData:true});
        try {
            const res= await axiosInstanace.get(`/message/chat-one/${chatOneId}`);
            set({messageChatOne:res.data});
            console.log(res.data);
        } catch (error) {
            console.log("getMessageForChatOne error");
            toast.error(error.response.data.message);
        }finally{
            set({isLoadingMessageData:false});
        }
    },
    recallMessage:async(message_id)=>{
        const{chatOneSelected,messageChatOne}=get();
        const authUser=useAuthStore.getState().authUser;
        try {
            let receiversId;
            if(chatOneSelected.isGroupChat){
                receiversId = chatOneSelected.users
                                .filter(user => user._id !== authUser._id)
                                .map(user => user._id);
            }else{
                receiversId=[chatOneSelected.userAnother._id];
            }
            const res=await axiosInstanace.put(`/message/recall/${get().chatOneSelected._id}`,{message_id,receiversId})
           set({
                messageChatOne: messageChatOne.map((msc) => {
                    if (msc._id === res.data._id) {
                    return { ...msc, ...res.data };
                    }
                    if (msc.replyTo && msc.replyTo._id === res.data._id) {
                    return {
                        ...msc,
                        replyTo: {
                            ...res.data,
                            senderId:msc.replyTo.senderId
                        }
                    };
                    }
                    return msc;
                })
            });
        } catch (error) {
            console.log("recallMessage error");
            console.log(error);
            toast.error(error.response.data.message);
        }
    },
    // data {text:...,imgBase64:...}
    // dữ liệu truyền cho ảnh phải là url image base64 
    sendMessageChatOne: async (data) => {
        const { chatOneSelected, messageChatOne } = get();
        const authUser = useAuthStore.getState().authUser;

        if (!chatOneSelected) return;

        // Tính receiversId (người nhận)
        let receiversId = [];
        if (chatOneSelected.isGroupChat) {
        receiversId = chatOneSelected.users
            .filter(u => u._id !== authUser._id)
            .map(u => u._id);
        } else {
        receiversId = [chatOneSelected.userAnother._id];
        }

        try {
        // data giờ có dạng: { text?, mediaBase64: [...]?, replyTo? }
        const payload = {
            text: data.text || "",
            mediaBase64: data.mediaBase64 || [], // ← mảng các { base64, type, filename, size, mimetype }
            replyTo: data.replyTo || null,
            receiversId
        };

        const res = await axiosInstanace.post(`/message/send/${chatOneSelected._id}`, payload);

        // Thêm tin nhắn mới vào danh sách (optimistic update)
        set({
            messageChatOne: [...messageChatOne, res.data]
        });

        } catch (error) {
        console.error("sendMessageChatOne error:", error);
        toast.error(error.response?.data?.message || "Gửi tin nhắn thất bại");
        }
    },
    subscribeToMessages:()=>{
        const{chatOneSelected}=get();
        if(!chatOneSelected) return;

        const socket=useAuthStore.getState().socket;
        socket.on("newMessage",(newMessage)=>{
            if(newMessage.chatOneId!==chatOneSelected._id) return;
            set({messageChatOne:[...get().messageChatOne,newMessage]});
        });
        socket.on("recallMessage",(rcMessage)=>{
            console.log("rcMessage",rcMessage);
            if(rcMessage.chatOneId!==chatOneSelected._id) return;
            set({
                messageChatOne:get().messageChatOne.map((msc) => {
                    if (msc._id === rcMessage._id) {
                    return { ...msc, ...rcMessage };
                    }
                    if (msc.replyTo && msc.replyTo._id === rcMessage._id) {
                    return {
                        ...msc,
                        replyTo: {
                            ...rcMessage,
                            senderId:msc.replyTo.senderId
                        }
                    };
                    }
                    return msc;
                })
            });
        })
    },
    unSubscribeToMessages:()=>{
        const socket=useAuthStore.getState().socket;
        socket.off("newMessage");
        socket.off("recallMessage");
    },
    // {chatOne_id,status}
    updateChatOneStatus:async(data)=>{
        const {chatOneSelected,rightSibarData}=get();
         try {
            const res= await axiosInstanace.put(`/chat-one/update`,data);
            set({rightSibarData:rightSibarData.map((rSI)=>(rSI._id===res.data._id)?{...rSI,...res.data}:rSI)});
            if(chatOneSelected._id===res.data._id){
                set({chatOneSelected:res.data})
            }
            console.log(res.data);
        } catch (error) {
            console.log("updateChatOneStatus error");
            // toast.error(error.response.data.message);
        }
    },
    refreshRiSideBarData:(rightSibarDataItem)=>{
        const {rightSibarData}=get();
        set({rightSibarData:rightSibarData.map((rSI)=>(rSI._id===rightSibarDataItem._id)?{...rSI,...rightSibarDataItem}:rSI)});
    },
    isRemoveChatOne:false,
    removeChatOne:async(chatOneId)=>{
        set({isRemoveChatOne:true});
        try {
            const {rightSibarData}=get();
            const res= await axiosInstanace.delete(`/chat-one/deleted/${chatOneId}`);
            if(res && res.data){
                set({chatOneSelected:null});
                set({rightSibarData:rightSibarData.filter((item)=>item._id!==chatOneId)});
            }
        } catch (error) {
            console.log("updateChatOneStatus error");
            toast.error("Lỗi xóa trò truyện!");
        }finally{
            set({isRemoveChatOne:false});
        }
    }
}))