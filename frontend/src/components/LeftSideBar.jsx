import { BookUser, MessageCircleMore } from "lucide-react";
import Dpic from "../assets/images/default_pic.png";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

const LeftSideBar = () => {
    const {authUser,logout}=useAuthStore();
    const [showFromPic,setShowFromPic]=useState(false);
    const location = useLocation();
  return (
    <div className="p-1.5 bg-green-500">
        <div className="relative">
            <button onClick={()=>setShowFromPic(!showFromPic)}>
                <img className="size-12 rounded-full border border-white cursor-pointer" src={authUser.avatar||Dpic} alt="dpic" />
            </button>
            {
                showFromPic?
                (<div className="z-10 absolute top-0 left-full w-2xs shadow-md bg-white border border-gray-300 rounded p-1">
                    <div className="select-none text-lg font-semibold p-2">{authUser.fullName}</div>
                    <hr className="border-t border-gray-400/40 m-0.5"/>
                    {/* <Link to={"/profile"} className="block select-none text-sm p-2 hover:bg-gray-100 duration-200">Hồ sơ của bạn</Link> */}
                    {/* <div className="select-none text-sm p-2 hover:bg-gray-100 duration-200">Cài đặt</div> */}
                    {/* <hr className="border-t-2 border-gray-400/20 m-0.5"/> */}
                    <button onClick={()=>logout()} className="block text-start w-[278px] text-sm p-2 hover:bg-gray-100 duration-200">Đăng xuất</button>
                </div>):""
            }
            
        </div>
        <div className="flex justify-center items-center mt-5">
            <Link to={"/"} className={`hover:bg-black/10 rounded-lg p-2 cursor-pointer ${location.pathname==="/"?"bg-black/10":""}`}>
                <MessageCircleMore className="size-7 text-white"/>
            </Link>
        </div>
        <div className="flex justify-center items-center mt-5">
           <Link to={"/profile"} className={`hover:bg-black/10 rounded-lg p-2 cursor-pointer ${location.pathname==="/profile"?"bg-black/10":""}`}>
                <BookUser className="size-7 text-white"/>
            </Link>
        </div>
        
    </div>
  )
}

export default LeftSideBar