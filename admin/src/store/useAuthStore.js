import {create} from "zustand";
import { axiosInstanace } from "../lib/axios";
import toast from "react-hot-toast";


export const useAuthStore=create((set,get)=>({
    authUser:null,
    isRegisting:false,
    isLogging:false,
    listUser:[],
    isGettingData:false,
    getAllUser:async()=>{
        set({isGettingData:true})
        try {
            const res=await axiosInstanace.get("/auth/admin/all");
            console.log("listUser",res.data);
            set({listUser:res.data});
        } catch (error) {
            
        }finally{
            set({isGettingData:false})
        }
    },
    blockUser: async(userId)=>{
        try {
            const listUser=get().listUser;
            const res=await axiosInstanace.put("/auth/admin/block-user",{userId});
            set({listUser:listUser.map((user)=>(user._id===res.data._id?res.data:user))});
        } catch (error) {
            toast.error("Lỗi khóa tài khoản")
        }
    },
    unBlockUser: async(userId)=>{
        try {
            const listUser=get().listUser;
            const res=await axiosInstanace.put("/auth/admin/unblock-user",{userId});
            set({listUser:listUser.map((user)=>(user._id===res.data._id?{...res.data}:{...user}))});
        } catch (error) {
            toast.error("Lỗi kích hoạt tài khoản")
        }
    },
    checkLoggedIn:async()=>{
        try {
            const res=await axiosInstanace.get("/auth/check-admin");
            set({authUser:res.data});
        } catch (error) {
            console.log("Chưa đăng nhập",error);
        }
    },
    
    loggingIn:async(data)=>{
        set({isLogging:true});
        try {
            const res=await axiosInstanace.post("/auth/login-admin",data);
            set({authUser:res.data});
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
            toast.success("Logged out successfully!");
        } catch (error){
            toast.error(error.response.data.message);
        }
    },
}))
