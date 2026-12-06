import { Loader2, Users } from "lucide-react";
import Dpic from "../assets/images/default_pic.png"; // Giả định đường dẫn này tồn tại
import toast from "react-hot-toast";
import { useChatGroupStore } from "../store/useChatGroupStore";

const NotAdminChatGroupProfile = ({chatGroup}) => {

  const {outGroup,isOutGroup}=useChatGroupStore();

  const handleOutGroup=()=>{
    toast((t) => (
      <span className="flex items-center">
          Bạn thực sự muốn rời khỏi group chat này?
          <button onClick={() => {
              outGroup(chatGroup._id);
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
    <div className="fixed z-40 left-2/5 flex justify-center items-center">
      <div className="bg-white rounded-xl shadow-2xl mx-4 transform transition-all duration-300 scale-100">
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Users className="size-6 text-green-600" />
                Thông tin nhóm
            </h2>
        </div>
        {/* Body Form */}
        <div className="p-5 space-y-4">
            {/* Phần 1: Tên nhóm & Ảnh nhóm */}
            <div className="flex items-center gap-4">
                {/* Ảnh nhóm */}
                <label className="flex-shrink-0 relative w-16 h-16 rounded-full overflow-hidden cursor-pointer border-2 border-gray-300">
                    <img 
                        src={chatGroup.chatGroupImage || 'https://placehold.co/100x100/cccccc/000000?text=Ảnh'} 
                        alt="Group avatar preview" 
                        className="w-full h-full object-cover" 
                    />
                </label>
                
                {/* Tên nhóm */}
                <div className="flex-grow">
                    <label className="text-sm font-medium text-gray-700 block mb-1">Tên nhóm</label>
                    <input 
                        type="text" 
                        value={chatGroup.chatGroupName}
                        readOnly
                        className="w-full p-2 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                    />
                </div>
            </div>
            
            {/* Phần 2: Chọn thành viên */}
            <div className="space-y-3 pt-3">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Số thành viên ({chatGroup.users.length})</h3>
                {/* Danh sách người dùng để chọn (có cuộn) */}
                <div className="h-64 overflow-y-auto border border-gray-200 rounded-lg p-2 space-y-1 bg-gray-50">
                    {chatGroup.users.map(user => {
                        return (
                            <div 
                                key={user._id} 
                                className={`flex items-center p-2 rounded-lg cursor-pointer transition duration-150`}
                            >
                                <img src={user.avatar || Dpic} alt={user.name} className="size-8 rounded-full object-cover mr-3" />
                                <div className="flex-1">
                                    <p className="font-medium text-gray-800">{user.fullName}</p>
                                    <p className="text-xs text-gray-500">{user.email}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="text-end">
                  {
                    isOutGroup?
                    (<button className="flex cursor-pointer text-red-600 items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100">
                    <Loader2 className="animate-spin" size={17} /> Đang rời đi...</button>)
                  :(<button onClick={()=>handleOutGroup()} className="flex cursor-pointer text-red-600 items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100">
                    Rời nhóm
                  </button>)
                  }
                </div>
            </div>
        </div>
      </div>
    </div>
  )
}

export default NotAdminChatGroupProfile