import { useAuthStore } from "../store/useAuthStore"
import Header from "../components/Header";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";
import CallPhone from "../components/CallPhone";
import LeftSideBar from "../components/LeftSideBar";
import RightSideBar from "../components/RightSideBar";
import { useChatOneStore } from "../store/useChatOneStore";
import { useCallVideoStore } from "../store/useCallVideoStore";
import ReceiveCallPhone from "../components/ReceiveCallPhone";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { Phone, PhoneOff } from "lucide-react";
import Da from "../assets/images/default_pic.png";
import ChatGroupContainer from "../components/ChatGroupContainer";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const{authUser,socket}=useAuthStore();
  const{chatOneSelected}=useChatOneStore();
  const {catchCallComing,catchCallerCancel,userCallYou,acceptCall,rejectedCall,isAcceptCall}=useCallVideoStore();


  const navigate = useNavigate();


  useEffect(()=>{
    if(authUser.isBlock){
      navigate("/clocked");
    }
  },[authUser])

  useEffect(()=>{
    catchCallComing(socket);
    catchCallerCancel(socket);
  },[])


  const handleAcceptCall=()=>{
    acceptCall(authUser,socket);
  }
  const handleRejectCall=()=>{
    rejectedCall(authUser,socket);
  }

  return (
    <div className="h-screen flex flex-col">
      {
        (userCallYou && !isAcceptCall)?(<div className="z-99 inset-x-0 absolute p-4 flex justify-center">
        <div className="w-[320px] bg-white rounded-2xl shadow-lg p-2 flex items-center gap-4 animate-fadeIn">
          
          <img
            className="w-14 h-14 rounded-full object-cover"
            src={userCallYou.avatar || Da}
            alt="avatar"
          />

          <div className="flex-1">
            <p className="font-semibold text-gray-900">{userCallYou.fullName}</p>
            <p className="text-sm text-gray-500 animate-pulse">Đang gọi cho bạn…</p>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={()=>handleAcceptCall()} className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white hover:bg-green-600">
             <Phone size={20} />
            </button>
            <button onClick={(()=>handleRejectCall())} className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white hover:bg-red-600">
             <PhoneOff size={20} />
            </button>
          </div>

        </div>
      </div>
      ):""
      }
      {
        isAcceptCall?(<ReceiveCallPhone />):""
      }
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <LeftSideBar/>
        {/*  */}
        <RightSideBar/>
        {chatOneSelected?(
            !chatOneSelected.isGroupChat?<ChatContainer/>:<ChatGroupContainer/>
        ):(<NoChatSelected />)}
        {/*  */}
      </div>
    </div>
  )
}

export default HomePage