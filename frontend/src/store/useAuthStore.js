import {create} from "zustand";
import { axiosInstanace } from "../lib/axios";
import toast from "react-hot-toast";
import io from "socket.io-client";

const BASE_URL="http://localhost:3000";

export const useAuthStore=create((set,get)=>({
    authUser:null,
    isRegisting:false,
    isLogging:false,
    socket:null,
    checkLoggedIn:async()=>{
        try {
            const res=await axiosInstanace.get("/auth/check");
            set({authUser:res.data});
            get().connectSocket();
        } catch (error) {
            console.log("Chưa đăng nhập",error);
        }
    },
    registing:async(data)=>{
        set({isRegisting:true});
        try {
            const res=await axiosInstanace.post("/auth/register",data);
            set({authUser:res.data});
            get().connectSocket();
            toast.success("Đăng ký thành công");
        } catch (error) {
            toast.error(error.response.data.message)
        }finally{
            set({isRegisting:false});
        }
    },
    loggingIn:async(data)=>{
        set({isLogging:true});
        try {
            const res=await axiosInstanace.post("/auth/login",data);
            set({authUser:res.data});
            get().connectSocket();
            toast.success("Đăng nhập thành công");
        } catch (error) {
            toast.error(error.response.data.message)
        }finally{
            set({isLogging:false});
        }
    },
    logout: async()=>{
        try{
            await axiosInstanace.post("/auth/logout");
            set({authUser:null});
            get().disconnectSocket();
            toast.success("Logged out successfully!");
        } catch (error){
            toast.error(error.response.data.message);
        }
    },

    isUpdatingProfile:false,
    updateAvatar:async(data)=>{
        set({isUpdatingProfile:true})
        try {
            const res =await axiosInstanace.put("/auth/update-avatar",data);
            set({authUser:res.data});
            toast.success("Update avatar successfully!");
        } catch (error) {
            console.log("updateAvatar error", error);
            toast.error(error.response.data.message);
        }finally{
            set({isUpdatingProfile:false})
        }
    },
    updateBackgroundImage:async(data)=>{
        set({isUpdatingProfile:true})
        try {
            const res =await axiosInstanace.put("/auth/update-background-image",data);
            set({authUser:res.data});
            toast.success("Update background image successfully!");
        } catch (error) {
            console.log("updateBackgroundImage error", error);
            toast.error(error.response.data.message);
        }finally{
            set({isUpdatingProfile:false})
        }
    },
    connectSocket:()=>{
        const {authUser}=get();
        if(!authUser || get().socket?.connected) return;
        const socket=io(BASE_URL,{
            query:{
                userId:authUser._id,
            },
        });
        socket.connect();
        set({socket:socket});
        // socket.on("getOnlineUsers",(userIds)=>{
        //     set({onlineUsers:userIds})
        // })
    },
    disconnectSocket:()=>{
        if(get().socket?.connected) get().socket.disconnect()
    },
    updateProfile: async (data) => {
        set({ isUpdatingProfile: true });
        try {
            const res = await axiosInstanace.put("/auth/update-profile", data);
            set({ authUser: res.data });
            toast.success("Cập nhật thông tin thành công!");
        } catch (error) {
            toast.error(error.response?.data?.message || "Cập nhật thất bại");
        } finally {
            set({ isUpdatingProfile: false });
        }
    },
    
}))
