import { Phone, Video, X } from "lucide-react";
import Dpic from "../assets/images/default_pic.png";
import { useChatOneStore } from "../store/useChatOneStore";
import { useCallVideoStore } from "../store/useCallVideoStore";
import { useAuthStore } from "../store/useAuthStore";
import { useState } from "react";
import UserAnotherInFo from "./UserAnotherInFo";

const ChatHeader = () => {
    const{chatOneSelected,setChatOneSelected}=useChatOneStore();
    const {authUser,socket}=useAuthStore();
    const {wanaCall,setCall}=useCallVideoStore();
    const[showInfo,setShowInfo]=useState(false);
    const handleCall=()=>{
        setCall(true);
        wanaCall(authUser,chatOneSelected,socket);
    }
  return (
    <div className='p-2.5 border-b border-base-300'>
        {
            showInfo?(<UserAnotherInFo chatOne={chatOneSelected}/>):''
        }
        <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
                {/* Avata */}
                <div className='avatar'>
                    <button onClick={()=>setShowInfo(!showInfo)} className='size-13 block rounded-full relative cursor-pointer'>
                        <img className="rounded-full" src={chatOneSelected.userAnother.avatar||Dpic} alt="dpic" />
                    </button>
                </div>

                {/* User info */}
                <div>
                    <h3 className="font-medium">{chatOneSelected.userAnother.fullName}</h3>
                    <p className="text-sm text-base-content/70">
                    {chatOneSelected.userAnother.email}
                    </p>
                    <p className="text-[10px] font-medium text-base-content/70">
                    {
                        chatOneSelected.status==="accepted"?"Bạn":"Chưa là bạn"
                    }
                    </p>
                </div>
            </div>
            {/* Close button */}
            <div className="flex gap-1.5 text-gray-700">
                {/* <button className="rounded-lg hover:bg-gray-200 p-2">
                    <Phone className="size-5"/>
                </button> */}
                {
                    chatOneSelected.status==="accepted"?(
                        <button onClick={()=>handleCall()} className="rounded-lg hover:bg-gray-200 p-2">
                            <Video className="size-6"/>
                        </button>
                    ):''
                }
                <button onClick={()=>setChatOneSelected(null)} className="rounded-lg hover:bg-gray-200 p-2">
                    <X className="size-6"/>
                </button>
            </div>
        </div>
    </div>
  )
}

export default ChatHeader