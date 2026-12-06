import { Phone, Video, X } from "lucide-react";
import Dpic from "../assets/images/default_pic.png";
import { useChatOneStore } from "../store/useChatOneStore";
import { useAuthStore } from "../store/useAuthStore";
import { useState } from "react";
import ChatGroupProfile from "./ChatGroupProfile";
import NotAdminChatGroupProfile from "./NotAdminChatGroupProfile";

const ChatGroupHeader = () => {
    const{chatOneSelected,setChatOneSelected}=useChatOneStore();
    const{authUser}=useAuthStore();
    const [showProfile,setShowProfile]=useState(false);
  return (
    <div className='p-2.5 border-b border-base-300'>
        {
            showProfile && chatOneSelected.groupAdmin._id===authUser._id?(<ChatGroupProfile setShowProfile={setShowProfile} chatGroup={chatOneSelected}/>):''
        }
        {
            showProfile && chatOneSelected.groupAdmin._id!==authUser._id?(<NotAdminChatGroupProfile chatGroup={chatOneSelected}/>):''
        }
        <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
                {/* Avata */}
                <div className='avatar'>
                    <button onClick={()=>setShowProfile(!showProfile)} className='size-13 rounded-full relative cursor-pointer'>
                        <img className="rounded-full" src={chatOneSelected.chatGroupImage||Dpic} alt="dpic" />
                    </button>
                </div>

                {/* User info */}
                <div>
                    <h3 className="font-medium">{chatOneSelected.chatGroupName}</h3>
                    <p className="text-sm text-base-content/70">
                    {"Thành viên: "+chatOneSelected.users.length.toString()}
                    </p>
                </div>
            </div>
            {/* Close button */}
            <div className="flex gap-1.5 text-gray-700">
                {/* <button className="rounded-lg hover:bg-gray-200 p-2">
                    <Phone className="size-5"/>
                </button>
                <button className="rounded-lg hover:bg-gray-200 p-2">
                    <Video className="size-6"/>
                </button> */}
                <button onClick={()=>setChatOneSelected(null)} className="rounded-lg hover:bg-gray-200 p-2">
                    <X className="size-6"/>
                </button>
            </div>
        </div>
    </div>
  )
}

export default ChatGroupHeader