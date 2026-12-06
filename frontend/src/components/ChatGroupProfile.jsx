import { X, Users, ImageUp, Search, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Dpic from "../assets/images/default_pic.png"; // Giả định đường dẫn này tồn tại
import { useChatOneStore } from '../store/useChatOneStore';
import { useAuthStore } from '../store/useAuthStore';
import { useChatGroupStore } from '../store/useChatGroupStore';


const ChatGroupProfile = ({chatGroup,setShowProfile}) => {
    const {authUser}=useAuthStore();
    const [groupName, setGroupName] = useState("");
    const [groupImage, setGroupImage] = useState(null);
    const [groupUsersUpdateIds,setGroupUsersUpdateIds]=useState(chatGroup.users.map((user)=>user._id))
    const [selectedMembers, setSelectedMembers] = useState([]); // Chứa IDs
    const [searchTerm, setSearchTerm] = useState('');
    const [searchTermRemove, setSearchTermRemove] = useState('');
    const [selectedMembersRemove, setSelectedMembersRemove] = useState([]); // Chứa IDs
    const {getDataForUpdateGroup,dataFriendsUpdate}=useChatOneStore();
    const {isUpdateGroup,updateGroup,isDeleteGroup,deleteGroup}=useChatGroupStore();

    useEffect(() => {
        // Thay thế getDataForCreateGroup
        getDataForUpdateGroup(groupUsersUpdateIds);
        // Giả lập việc set dataFriendss nếu nó được lấy bất đồng bộ
        // setDataFriendss(mockDataFriendss); 
    }, []);

    const handleCancel=()=>{
        setGroupName("");
        setGroupImage(null);
        setGroupUsersUpdateIds(chatGroup.users.map((user)=>user._id));
        setSelectedMembers([]);
        setSelectedMembersRemove([]);
        setShowProfile(false);
    }
    const handleDeleteGroup=()=>{
    toast((t) => (
        <span className="flex items-center">
            Bạn thực sự muốn xóa group chat này?
            <button onClick={() => {
                deleteGroup(chatGroup._id);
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
    const handleUpdate= async()=>{
        if(groupName.length >= 3 || groupImage!=null || selectedMembersRemove.length !== 0|| selectedMembers.length!==0){
            await updateGroup(
                chatGroup._id,
                {   chatGroupName:groupName, 
                    chatGroupImage:groupImage,
                    users:groupUsersUpdateIds
                }
            )
            setShowProfile(false);
        }else{
            toast.error("Không có sự thay đổi!")
        }
    }

    // Hàm mô phỏng xử lý thay đổi ảnh (Giữ nguyên)
    const handleImageChange = (e) => {
        const imageUpload = e.target.files[0];
        if (!imageUpload) {
            return;
        }
        const reader = new FileReader();
        reader.readAsDataURL(imageUpload);

        reader.onload = async () => {
            const base64Image = reader.result;
            setGroupImage(base64Image);
        };
    };

    // Hàm mô phỏng chọn/bỏ chọn thành viên (Giữ nguyên)
    const toggleMemberSelection = (user) => {
        setSelectedMembers(prev =>
            prev.includes(user._id)
                ? prev.filter(id => id !== user._id)
                : [...prev, user._id]
        );
        setGroupUsersUpdateIds(prev =>
            prev.includes(user._id)
                ? prev.filter(id => id !== user._id)
                : [...prev, user._id]
        );
    };
    const toggleMemberSelectionRemove = (user) => {
        setSelectedMembersRemove(prev =>
            prev.includes(user._id)
                ? prev.filter(id => id !== user._id)
                : [...prev, user._id]
        );
        setGroupUsersUpdateIds(prev =>
            prev.includes(user._id)
                ? prev.filter(id => id !== user._id)
                : [...prev, user._id]
        );
    };

    // Lọc danh sách người dùng dựa trên từ khóa tìm kiếm (Giữ nguyên)
    const filteredUsers = dataFriendsUpdate.filter(user =>
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredUsersRemove = chatGroup.users.filter(user =>
        user.fullName.toLowerCase().includes(searchTermRemove.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTermRemove.toLowerCase())
    );

    // Tìm kiếm User object từ ID đã chọn (để hiển thị thẻ) (Giữ nguyên)
    const selectedUserObjects = dataFriendsUpdate.filter(user => selectedMembers.includes(user._id));
    const selectedUserObjectsRemove = chatGroup.users.filter(user => selectedMembersRemove.includes(user._id));

    return (
        // Overlay nền mờ
        <div
            className="fixed z-40 left-2/5 flex justify-center items-center"
        // onClick={()=>setShowCreateGroup(false)} // Đóng khi click ra ngoài
        >
            {/* Modal chính */}
            <div
                className="bg-white rounded-xl shadow-2xl mx-4 transform transition-all duration-300 scale-100"
            >
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <Users className="size-6 text-green-600" />
                        Cập nhật nhóm trò chuyện
                    </h2>
                </div>

                {/* Body Form */}
                <div className="p-5 space-y-4">
                    {/* Phần 1: Tên nhóm & Ảnh nhóm */}
                    <div className="flex items-center gap-4">
                        {/* Ảnh nhóm */}
                        <label htmlFor="group-image-upload" className="flex-shrink-0 relative w-16 h-16 rounded-full overflow-hidden cursor-pointer border-2 border-dashed border-gray-300 hover:border-green-500 transition-all duration-200 group">
                            <img
                                src={groupImage || chatGroup.chatGroupImage|| 'https://placehold.co/100x100/cccccc/000000?text=Ảnh'}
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
                                value={groupName || chatGroup.chatGroupName}
                                onChange={(e) => setGroupName(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                            />
                        </div>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-800 border-b">Số thành viên ({groupUsersUpdateIds.length})</h3>
                    <div className='flex gap-3'>
                    {/* Phần 2: Chọn thành viên DELETE*/}
                    <div className="space-y-3 pt-1 w-80">

                        {/* Thẻ thành viên đã chọn */}
                        <div className="flex flex-wrap gap-2 min-h-[30px] p-1 border border-gray-200 rounded-lg">
                            {selectedUserObjectsRemove.map(user => (
                                <div
                                    key={user._id}
                                    className="flex items-center bg-red-100 text-red-800 text-sm font-medium px-3 py-1 rounded-full cursor-pointer hover:bg-red-200 transition duration-150"
                                    onClick={() => toggleMemberSelectionRemove(user)}
                                >
                                    {user.fullName}
                                    <X className="size-3 ml-1" />
                                </div>
                            ))}
                            {selectedMembersRemove.length === 0 && <span className="text-sm text-gray-400 p-1">Chọn thành viên cần xóa bên dưới...</span>}
                        </div>

                        {/* Thanh tìm kiếm người dùng */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm theo tên hoặc email"
                                value={searchTermRemove}
                                onChange={(e) => setSearchTermRemove(e.target.value)}
                                className="w-full p-2 pl-10 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                            />
                        </div>

                        {/* Danh sách người dùng để chọn (có cuộn) */}
                        <div className="h-38 overflow-y-auto border border-gray-200 rounded-lg p-2 space-y-1 bg-gray-50">
                            {filteredUsersRemove.length === 0 && (
                                <div className="text-center text-gray-500 p-4">Không tìm thấy người dùng nào.</div>
                            )}

                            {filteredUsersRemove.map(user => {
                                const isSelected = selectedMembersRemove.includes(user._id);
                                if(user._id==authUser._id){return}
                                return (
                                    <div
                                        key={user._id}
                                        className={`flex items-center p-2 rounded-lg cursor-pointer transition duration-150 ${isSelected ? 'bg-red-50 ring-2 ring-red-300' : 'hover:bg-gray-100'}`}
                                        onClick={() => toggleMemberSelectionRemove(user)}
                                    >
                                        <img src={user.avatar || Dpic} alt={user.fullName} className="size-8 rounded-full object-cover mr-3" />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-800">{user.fullName}</p>
                                            <p className="text-xs text-gray-500">{user.email}</p>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            readOnly // Chỉ dùng để hiển thị trạng thái, click được xử lý ở div cha
                                            className="checkbox checkbox-error checkbox-sm"
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <div className="space-y-3 pt-1  w-80">
                        {/* Thẻ thành viên đã chọn */}
                        <div className="flex flex-wrap gap-2 min-h-[30px] p-1 border border-gray-200 rounded-lg">
                            {selectedUserObjects.map(user => (
                                <div
                                    key={user._id}
                                    className="flex items-center bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full cursor-pointer hover:bg-green-200 transition duration-150"
                                    onClick={() => toggleMemberSelection(user)}
                                >
                                    {user.fullName}
                                    <X className="size-3 ml-1" />
                                </div>
                            ))}
                            {selectedMembers.length === 0 && <span className="text-sm text-gray-400 p-1">Chọn bạn bè muốn add bên dưới...</span>}
                        </div>

                        {/* Thanh tìm kiếm người dùng */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm theo tên hoặc email"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full p-2 pl-10 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                            />
                        </div>

                        {/* Danh sách người dùng để chọn (có cuộn) */}
                        <div className="h-38 overflow-y-auto border border-gray-200 rounded-lg p-2 space-y-1 bg-gray-50">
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
                                        <img src={user.avatar || Dpic} alt={user.fullName} className="size-8 rounded-full object-cover mr-3" />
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
                </div>
                {/* Footer */}
                <div className='flex justify-between'>
                    <div className='flex items-center p-4'>
                    {
                        isDeleteGroup?
                        (<button className="flex cursor-pointer text-red-600 items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100">
                        <Loader2 className="animate-spin" size={17} /> Đang xóa nhóm...</button>)
                        :(<button onClick={()=>handleDeleteGroup()} className="cursor-pointer text-red-600 items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100">
                            Xóa nhóm
                        </button>)
                    }
                    </div>
                    <div className="p-4 border-t border-gray-200 flex justify-end gap-3">
                        {
                            !isUpdateGroup &&
                            <button onClick={()=>handleCancel()}
                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition duration-150 font-medium"
                            >
                                Hủy bỏ
                            </button>
                        }
                        <button
                            onClick={() =>{handleUpdate()}}
                            disabled={isUpdateGroup}
                            className={`px-4 py-2 text-white rounded-lg transition duration-150 font-medium 
                                    bg-green-600 hover:bg-green-500
                            `}
                        >
                            {isUpdateGroup ? (<><Loader2 className="animate-spin inline size-5" />Đang cập nhật...</>) : "Cập nhật"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatGroupProfile;