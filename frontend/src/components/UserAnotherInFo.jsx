import { Loader2, Trash } from "lucide-react";
import bd_pic from "../assets/images/bd_pic.png";
import Dpic from "../assets/images/default_pic.png";
import toast from "react-hot-toast";
import { useChatOneStore } from "../store/useChatOneStore";

const UserAnotherInFo = ({chatOne}) => {
  
  const {isRemoveChatOne,removeChatOne}=useChatOneStore();

  const handleRemoveChatOne=()=>{
    toast((t) => (
        <span className="flex items-center">
            Bạn thực sự muốn xóa cuộc trò truyện này?
            <button onClick={() => {
                removeChatOne(chatOne._id)
                toast.dismiss(t.id)
            }}
            className="bg-red-500 text-gray-100 px-2 py-1 rounded-lg ml-1 font-semibold"
            >
            Đúng
            </button>
            <button onClick={() => {
                toast.dismiss(t.id)
            }}
            className="bg-gray-100 px-2 py-1 rounded-lg ml-1 font-semibold"
            >
            Không
            </button>
        </span>
        ));
  }

  return (
    <div className="fixed left-1/2 bottom-1/5 z-40 bg-white flex-1">
      <div className="flex justify-center">
        <div className="w-[360px] h-10/12 p-6 shadow-md">
            <div className="relative">
              <img src={chatOne.userAnother.bgImage||bd_pic} alt="dppic" className="w-[360px] h-40 object-cover" />
              <img src={chatOne.userAnother.avatar||Dpic} className="absolute z-5 right-1/2 translate-x-1/2 translate-y-1/4 bottom-0 size-25 rounded-full border-2 border-white" alt="dppic" />
            </div>
            <div className="mt-8 text-center relative">
              <span className="font-semibold">{chatOne.userAnother.fullName}</span>
            </div>
            <div className="h-0.5 bg-gray-300 my-5 mx-20"></div>
            <div className="flex justify-between p-2 text-sm">
              <div className="text-gray-500">Email</div>
              <div >{chatOne.userAnother.email}</div>
            </div>
            <div className="flex justify-between p-2 text-sm">
              <div className="text-gray-500">Ngày sinh</div>
              <div >{chatOne.userAnother.birthday?.split("T")[0] || "Chưa có thông tin"}</div>
            </div>
            <div className="flex justify-between p-2 text-sm">
              <div className="text-gray-500">Tạo tải khoản từ </div>
              <div>{chatOne.userAnother.createdAt?.split("T")[0]}</div>
            </div>
            <div>
              {
                isRemoveChatOne?
                (<button className="flex cursor-pointer text-red-600 items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100">
                  <Loader2 className="animate-spin" size={17} /> Đang xóa...</button>)
                :(<button onClick={()=>handleRemoveChatOne()} className="flex cursor-pointer text-red-600 items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100">
                  <Trash size={17} /> Xóa chat
                </button>)
              }
              
            </div>
        </div>
      </div>
    </div>
  )
}

export default UserAnotherInFo