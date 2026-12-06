import { Loader2, X } from "lucide-react";
import { useState } from "react";
import Dpic from "../assets/images/default_pic.png";
import { useFindStore } from "../store/useFindStore";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/useAuthStore";
import { useChatOneStore } from "../store/useChatOneStore";

const FindUser = ({setShowFind}) => {

    const {isFinding,userResult,findFunction,chatOneChecked,SendingFriendRequest,isSendingFriendRequest}=useFindStore();
    const {authUser}=useAuthStore();
    const {updateChatOneStatus}=useChatOneStore();
    const [formData,setFormData]=useState({
        email:"",
    })
    const validateForm=()=>{
        if(!formData.email.trim()) return toast.error("Hãy nhập email");
        if(!/\S+@\S+\.\S+/.test(formData.email)) return toast.error("Hãy nhập email đúng");

        return true;
    }

    const handleFormSubmit=(e)=>{
        e.preventDefault();
        const validated=validateForm();
        if(validated===true){
            return findFunction(formData.email);
        }
    }

    const handleSendFriendRequest=(user2Id)=>{
        return SendingFriendRequest(user2Id);
    }
    const handleAccept=(chatOneChecked)=>{
        updateChatOneStatus({chatOne_id:chatOneChecked._id,status:"accepted"});
        setFormData({email:""});
        setShowFind(false);
    }
    const handleReject=(chatOneChecked)=>{
        updateChatOneStatus({chatOne_id:chatOneChecked._id,status:"rejected"});
        setFormData({email:""});
        setShowFind(false);
    }
  return (
            <div className="bg-white p-4 rounded-lg shadow-sm mb-1">
                <div className="flex items-center justify-between">
                    <span className="font-semibold">Thêm bạn</span>
                    <button onClick={()=>setShowFind(false)} className="btn px-1.5 py-1"><X className="size-5"/></button>
                </div>
                <div className="h-0.5 bg-gray-300 mb-5 mt-0.5"></div>
                <form onSubmit={(e)=>handleFormSubmit(e)}>
                    <div className="form-controll mb-2.5">
                            <label className="mb-1.5 block">Nhập email của người bạn cần tìm</label>
                            <input 
                            type="text" 
                            className="w-full focus:outline-1 outline-gray-400 px-3.5 py-1.5 border border-gray-600 rounded-lg" 
                            placeholder="Email..."
                            value={formData.email}
                            onChange={(e)=>setFormData({...formData,email:e.target.value})}
                            />
                    </div>
                    <div className="flex justify-center mt-7">
                        <button type="submit" className="flex items-center gap-1 text-white bg-gradient-to-r from-green-400 via-green-500 to-green-600 hover:bg-gradient-to-br shadow-lg shadow-green-800/50 font-bold rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2">
                        {
                            !isFinding?"Tìm":(<><Loader2 className="animate-spin inline size-5"/>Loading...</>)
                        }
                        </button>
                    </div>
                </form>
                {
                    userResult && userResult._id !== authUser._id?(<div>
                        <div className={`flex items-center gap-2 px-3 py-2 shadow-sm`}>
                            <div>
                                <img className="size-12 rounded-full" src={userResult.avatar||Dpic} alt="profile"/>
                            </div>
                            <div className="flex-1">{userResult.fullName}</div>
                            <div>
                                {
                                    !chatOneChecked || chatOneChecked.status==="rejected"?(<button onClick={()=>handleSendFriendRequest(userResult._id)} className="py-1.5 px-3 bg-green-500 rounded-3xl text-white font-semibold cursor-pointer">Kết bạn</button>):""
                                }
                                {
                                    chatOneChecked&&chatOneChecked.status==="pending"&& chatOneChecked.user1===authUser._id?(<button className="py-1.5 px-3 bg-green-500 rounded-3xl text-white font-semibold cursor-pointer">Đã gửi yêu cầu</button>):""
                                }
                                {
                                    chatOneChecked && chatOneChecked.status==="pending" && chatOneChecked.user1!==authUser._id?(<><button onClick={()=>handleAccept(chatOneChecked)} className="py-1 px-1.5 text-[12px] bg-green-500 rounded-3xl text-white font-semibold cursor-pointer">Đồng ý</button><button onClick={()=>handleReject(chatOneChecked)} className="py-1 px-1.5 text-[12px] bg-red-500 rounded-3xl text-white font-semibold cursor-pointer">Từ chối</button></>):""
                                }
                                {
                                    chatOneChecked && chatOneChecked.status==="accepted" && <button className="py-1.5 px-3 bg-green-500 rounded-3xl text-white font-semibold cursor-pointer">Đã là bạn</button>
                                }
                            </div>
                        </div>
                    </div>):""
                }
                {
                    userResult && userResult._id === authUser._id?(<div>
                        <div className={`flex items-center gap-2 px-3 py-2 shadow-sm`}>
                            <div>
                                <img className="size-12 rounded-full" src={userResult.avatar||Dpic} alt="profile"/>
                            </div>
                            <div className="flex-1">{userResult.fullName}</div>
                            <div>
                            </div>
                        </div>
                    </div>):""
                }
          </div>
  )
}

export default FindUser