import { create } from "zustand";
import { axiosInstanace } from "../lib/axios";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore";
import { useChatOneStore } from "./useChatOneStore"; // Cần để cập nhật RightSideBarData (Tất cả)

export const useChatGroupStore = create((set, get) => ({
    chatGroupSelected: null,
    isCreatingGroup: false,
    groupChats: [],
    isLoadingGroupChats: false,
    
    // Hàm gọi API tạo nhóm chat
    createGroupChat: async (groupData) => {
        set({ isCreatingGroup: true });
        try {
            // groupData: { chatGroupName, users: [id1, id2, ...], chatGroupImage }
            const res = await axiosInstanace.post("/chat-group", groupData);
            
            // Thêm nhóm mới vào danh sách
            set((state) => ({ 
                groupChats: [res.data, ...state.groupChats] 
            }));

            // Cập nhật lại rightSibarData tổng hợp
            useChatOneStore.getState().addNewChatToRightSibar(res.data);

            toast.success(`Tạo nhóm "${res.data.chatGroupName}" thành công!`);
            
        } catch (error) {
            console.log("createGroupChat error", error);
            toast.error(error.response?.data?.message || "Lỗi khi tạo nhóm chat.");
        } finally {
            set({ isCreatingGroup: false });
        }
    },

    // Hàm gọi API lấy tất cả các nhóm chat mà user là thành viên
    fetchGroupChats: async () => {
        set({ isLoadingGroupChats: true });
        try {
            const res = await axiosInstanace.get("/chat-group");
            set({ groupChats: res.data });
        } catch (error) {
            console.log("fetchGroupChats error", error);
            toast.error(error.response?.data?.message || "Lỗi khi tải danh sách nhóm chat.");
        } finally {
            set({ isLoadingGroupChats: false });
        }
    },
    setGroupChats: (groupChats) => {
        set({ groupChats });
    },
    //data { chatGroupName, chatGroupImage, users }
    // router.put("/:chatId",loggedIn,updateGroupChat)
    //chatGroupId const { chatId } = req.params;
    isUpdateGroup:false,
    updateGroup:async(chatGroupId,data)=>{
        set({isUpdateGroup:true})
        try {
            const setChatOneSelected=useChatOneStore.getState().setChatOneSelected;
            const refreshRiSideBarData=useChatOneStore.getState().refreshRiSideBarData;
            const res= await axiosInstanace.put(`/chat-group/update/${chatGroupId}`,data);
            if(res){
                console.log("groupUpdate",res.data);
                refreshRiSideBarData(res.data);
                setChatOneSelected(res.data);
                toast.success("Cập nhật thành công");
            }
        } catch (error) { 
            toast.error("Lỗi cập nhật group chat!")
            console.log(error);
        }finally{
            set({isUpdateGroup:false})
        }
    },
    isOutGroup:false,
    outGroup:async(chatGroupId)=>{
        set({isOutGroup:true})
        try {
            const setChatOneSelected=useChatOneStore.getState().setChatOneSelected;
            const rightSibarData=useChatOneStore.getState().rightSibarData;
            const setRightSibarData=useChatOneStore.getState().setRightSibarData;
            const res= await axiosInstanace.put(`/chat-group/out`,{ chatGroupId: chatGroupId});
            if(res){
                const rightData=rightSibarData.filter((item)=>item._id!==res.data._id);
                setRightSibarData(rightData);
                setChatOneSelected(null);
                toast.success(`Bạn đã rời khỏi group chat ${res.data.chatGroupName} rồi đấy!`);
            }
        } catch (error) { 
            toast.error("Lỗi outGroup!")
            console.log(error);
        }finally{
            set({isOutGroup:false})
        }
    },
    //chat-group/:chatGroupId
    isDeleteGroup:false,
    deleteGroup:async(chatGroupId)=>{
        set({isDeleteGroup:true})
        try {
            const setChatOneSelected=useChatOneStore.getState().setChatOneSelected;
            const rightSibarData=useChatOneStore.getState().rightSibarData;
            const setRightSibarData=useChatOneStore.getState().setRightSibarData;
            const res= await axiosInstanace.delete(`/chat-group/${chatGroupId}`);
            if(res){
                const rightData=rightSibarData.filter((item)=>item._id!==res.data._id);
                setRightSibarData(rightData);
                setChatOneSelected(null);
                toast.success(`Đã xóa group chat ${res.data.chatGroupName} thành công`);
            }
        } catch (error) { 
            toast.error("Lỗi deleteGroup!")
            console.log(error);
        }finally{
            set({isDeleteGroup:false})
        }
    }
}));