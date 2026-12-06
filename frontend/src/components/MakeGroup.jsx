import { X, Users, ImageUp, Search, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useChatOneStore } from '../store/useChatOneStore';
import { useEffect } from 'react';
import { useChatGroupStore } from '../store/useChatGroupStore';
import toast from 'react-hot-toast';
import Dpic from "../assets/images/default_pic.png";

const MakeGroup = ({ setShowCreateGroup }) => {
    // State mô phỏng (không có logic)
    const [groupName, setGroupName] = useState('');
    const [groupImage, setGroupImage] = useState(null);
    const [selectedMembers, setSelectedMembers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    const {getDataForCreateGroup,dataFriends}=useChatOneStore();
    const {createGroupChat,isCreatingGroup}=useChatGroupStore();
    useEffect(()=>{
        getDataForCreateGroup();
    },[])

    const createGroupHanle=async()=>{
        if(!groupName || !groupName.trim()){
            toast.error("Chưa đặt tên group");
            return;
        }
        // (Body: chatGroupName, users, chatGroupImage)
        await createGroupChat({
            chatGroupName:groupName,
            users:selectedMembers, 
            chatGroupImage:groupImage
        })
        setShowCreateGroup(false);
    }
    // Hàm mô phỏng xử lý thay đổi ảnh
    const handleImageChange = (e) => {
        const imageUpload=e.target.files[0];
        if(!imageUpload){
        return;
        }
        const reader=new FileReader();
        reader.readAsDataURL(imageUpload);

        reader.onload = async()=>{
            const base64Image= reader.result;
            setGroupImage(base64Image);
        }
    };

    // Hàm mô phỏng chọn/bỏ chọn thành viên
    const toggleMemberSelection = (user) => {
        setSelectedMembers(prev => 
            prev.includes(user._id) 
                ? prev.filter(id => id !== user._id) 
                : [...prev, user._id]
        );
    };

    // Lọc danh sách người dùng dựa trên từ khóa tìm kiếm
    const filteredUsers = dataFriends.filter(user =>
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    // Tìm kiếm User object từ ID đã chọn (để hiển thị thẻ)
    const selectedUserObjects = dataFriends.filter(user => selectedMembers.includes(user._id));

    return (
        // Overlay nền mờ
        <div 
            className="fixed inset-0 z-50 bg-black/30 flex justify-center items-center backdrop-blur-sm"
            // onClick={()=>setShowCreateGroup(false)} // Đóng khi click ra ngoài
        >
            {/* Modal chính */}
            <div 
                className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 transform transition-all duration-300 scale-100"
                onClick={(e) => e.stopPropagation()} // Ngăn chặn sự kiện click lan ra ngoài (đóng modal)
            >
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <Users className="size-6 text-green-600" />
                        Tạo nhóm trò chuyện
                    </h2>
                    <button 
                        onClick={()=>setShowCreateGroup(false)} 
                        className="p-1 rounded-full text-gray-400 hover:bg-red-100 hover:text-red-600 transition duration-150"
                    >
                        <X className="size-6" />
                    </button>
                </div>

                {/* Body Form */}
                <div className="p-5 space-y-4">
                    {/* Phần 1: Tên nhóm & Ảnh nhóm */}
                    <div className="flex items-center gap-4">
                        {/* Ảnh nhóm */}
                        <label htmlFor="group-image-upload" className="flex-shrink-0 relative w-16 h-16 rounded-full overflow-hidden cursor-pointer border-2 border-dashed border-gray-300 hover:border-green-500 transition-all duration-200 group">
                            <img 
                                src={groupImage || 'https://placehold.co/100x100/cccccc/000000?text=Ảnh'} 
                                alt="Group avatar preview" 
                                className="w-full h-full object-cover" 
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <ImageUp className="size-6 text-white" />
                            </div>
                            <input
                                type="file"
                                id="group-image-upload"
                                className="hidden"
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                        </label>
                        
                        {/* Tên nhóm */}
                        <div className="flex-grow">
                            <label className="text-sm font-medium text-gray-700 block mb-1">Tên nhóm</label>
                            <input 
                                type="text" 
                                placeholder="Nhập tên nhóm trò chuyện (tối thiểu 3 ký tự)" 
                                value={groupName}
                                onChange={(e) => setGroupName(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                            />
                        </div>
                    </div>
                    
                    {/* Phần 2: Chọn thành viên */}
                    <div className="space-y-3 pt-3">
                        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Thêm thành viên ({selectedMembers.length})</h3>
                        
                        {/* Thẻ thành viên đã chọn */}
                        <div className="flex flex-wrap gap-2 min-h-[30px] p-1 border border-gray-200 rounded-lg">
                            {selectedUserObjects.map(user => (
                                <div 
                                    key={user.id} 
                                    className="flex items-center bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full cursor-pointer hover:bg-green-200 transition duration-150"
                                    onClick={() => toggleMemberSelection(user)}
                                >
                                    {user.fullName} 
                                    <X className="size-3 ml-1" />
                                </div>
                            ))}
                            {selectedMembers.length === 0 && <span className="text-sm text-gray-400 p-1">Chọn bạn bè bên dưới...</span>}
                        </div>

                        {/* Thanh tìm kiếm người dùng */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder="Tìm kiếm bạn bè theo tên hoặc email" 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full p-2 pl-10 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                            />
                        </div>

                        {/* Danh sách người dùng để chọn (có cuộn) */}
                        <div className="h-64 overflow-y-auto border border-gray-200 rounded-lg p-2 space-y-1 bg-gray-50">
                            {filteredUsers.length === 0 && (
                                <div className="text-center text-gray-500 p-4">Không tìm thấy người dùng nào.</div>
                            )}

                            {filteredUsers.map(user => {
                                const isSelected = selectedMembers.includes(user._id);
                                return (
                                    <div 
                                        key={user._id} 
                                        className={`flex items-center p-2 rounded-lg cursor-pointer transition duration-150 ${isSelected ? 'bg-green-50 ring-2 ring-green-300' : 'hover:bg-gray-100'}`}
                                        onClick={() => toggleMemberSelection(user)}
                                    >
                                        <img src={user.avatar || Dpic} alt={user.name} className="size-8 rounded-full object-cover mr-3" />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-800">{user.fullName}</p>
                                            <p className="text-xs text-gray-500">{user.email}</p>
                                        </div>
                                        <input 
                                            type="checkbox" 
                                            checked={isSelected}
                                            readOnly // Chỉ dùng để hiển thị trạng thái, click được xử lý ở div cha
                                            className="checkbox checkbox-success checkbox-sm"
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 flex justify-end gap-3">
                    <button 
                        onClick={()=>setShowCreateGroup(false)} 
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition duration-150 font-medium"
                    >
                        Hủy bỏ
                    </button>
                    <button 
                        onClick={() => createGroupHanle()}
                        disabled={groupName.length < 3 || selectedMembers.length < 2}
                        className={`px-4 py-2 text-white rounded-lg transition duration-150 font-medium ${
                            groupName.length >= 3 && selectedMembers.length >= 2 
                                ? 'bg-green-600 hover:bg-green-500' 
                                : 'bg-green-700/50 cursor-not-allowed'
                        }`}
                    >
                        {isCreatingGroup?(<><Loader2 className="animate-spin inline size-5"/>Đang tạo...</>):"Tạo nhóm"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MakeGroup;