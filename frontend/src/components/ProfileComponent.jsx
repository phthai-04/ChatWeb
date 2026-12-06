import { Camera, ImageUp, Pencil, PhoneOff, Video, X } from "lucide-react"
import Dpic from "../assets/images/default_pic.png";
import bd_pic from "../assets/images/bd_pic.png";
import ProfileHeader from "./ProfileHeader";
import { useAuthStore } from "../store/useAuthStore";
import { useState } from "react";
import toast from "react-hot-toast";
const ProfileComponent = () => {
   

  const {authUser,isUpdatingProfile,updateProfile,updateAvatar,updateBackgroundImage}=useAuthStore();
  const [avatarSelected,setAvatarSelected]=useState(null);
  const [bgImageSelected,setBgImageSelected]=useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: authUser.fullName || "",
    email: authUser.email || "",
    birthday: authUser.birthday ? authUser.birthday.split("T")[0] : "",
  });
  const handleSubmit = async (e) => {
    e.preventDefault();
    // 1. Kiểm tra fullName
    if (!formData.fullName || formData.fullName.trim() === "") {
      toast.error("Họ và tên không được để trống!");
      return;
    }

    // 2. Kiểm tra định dạng email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Email không hợp lệ! Vui lòng nhập đúng định dạng.");
      return;
    }

    // 3. Kiểm tra ngày sinh (nếu có nhập)
    if (formData.birthday) {
      const birthDate = new Date(formData.birthday);
      const today = new Date();
      const minAgeDate = new Date(
        today.getFullYear() - 6,
        today.getMonth(),
        today.getDate()
      );

      // Nếu ngày sinh >= ngày hiện tại - 6 năm → chưa đủ 6 tuổi
      if (birthDate >= minAgeDate) {
        toast.error("Bạn phải ít nhất 6 tuổi để sử dụng dịch vụ này!");
        return;
      }

      // Bonus: Không cho chọn ngày trong tương lai
      if (birthDate > today) {
        toast.error("Ngày sinh không được là ngày trong tương lai!");
        return;
      }
    }
    await updateProfile(formData);
    setIsEditing(false); 
  };
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleAvatarUpload=async(e)=>{
    const imageUpload=e.target.files[0];
    if(!imageUpload){
      return;
    }
    const reader=new FileReader();
    reader.readAsDataURL(imageUpload);

    reader.onload = async()=>{
      const base64Image= reader.result;
      setAvatarSelected(base64Image);
      await updateAvatar({profilePic:base64Image});
    }
  }
  const hanldeBgImageUpload=async(e)=>{
    const imageUpload=e.target.files[0];
    if(!imageUpload){
      return
    }
    const reader=new FileReader();
    reader.readAsDataURL(imageUpload);
    reader.onload=async()=>{
      const base64Image=reader.result;
      setBgImageSelected(base64Image);
      await updateBackgroundImage({bgImage:base64Image});
    }
  }
  return (
    <div className="flex-1">
      <ProfileHeader/>
      <div className="flex justify-center">
        {
          isEditing && (
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 animate-in fade-in zoom-in duration-200">
          {/* Nút đóng */}
          <button
            onClick={()=>setIsEditing(false)}
            className="absolute top-4 right-4 btn btn-circle btn-ghost btn-sm hover:bg-gray-200"
          >
            <X className="size-5" />
          </button>

          <h2 className="text-2xl font-bold text-center mb-6">Chỉnh sửa thông tin cá nhân</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="input input-bordered w-full"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input input-bordered w-full"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ngày sinh</label>
              <input
                type="date"
                name="birthday"
                value={formData.birthday}
                onChange={handleChange}
                className="input input-bordered w-full"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="btn btn-primary flex-1"
              >
                {isUpdatingProfile ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : (
                  "Lưu thay đổi"
                )}
              </button>
              <button
                onClick={()=>setIsEditing(false)}
                type="button"
                className="btn btn-ghost flex-1"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
        )
      }
        <div className="w-[360px] h-10/12 p-6">
            <div className="relative">
              <img src={authUser.bgImage||bgImageSelected||bd_pic} alt="dppic" className="w-[360px] h-40 object-cover" />
              <label htmlFor="bgimage-upload" className={`absolute z-6 top-2 right-2 bg-gray-100/70 hover:bg-gray-100 p-2 rounded-full cursor-pointer
              transition-all duration-200`}>
                <ImageUp className="size-5 text-gray-500"/>
                <input
                  type="file"
                  id="bgimage-upload"
                  className="hidden"
                  accept="image/*"
                  onChange={hanldeBgImageUpload}
                  // disabled={isUpdatingProfile}
                />
              </label>
              <img src={avatarSelected||authUser.avatar||Dpic} className="absolute z-5 right-1/2 translate-x-1/2 translate-y-1/4 bottom-0 size-25 rounded-full border-2 border-white" alt="dppic" />
              <label htmlFor="avatar-upload" className={`absolute z-6 left-7/12 -bottom-4 bg-gray-100/70 hover:bg-gray-100 p-2 rounded-full cursor-pointer
              transition-all duration-200`}>
                <Camera className="size-5 text-gray-500"/>
                <input
                  type="file"
                  id="avatar-upload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  // disabled={isUpdatingProfile}
                />
              </label>
            </div>
            <div className="mt-8 text-center relative">
              <span className="font-semibold">{authUser.fullName}</span>
              <button onClick={()=>setIsEditing(true)} className="absolute translate-x-1 btn btn-circle size-7 border-none">
                <Pencil className="size-4"/>
              </button>
            </div>
            <div className="h-0.5 bg-gray-300 my-5 mx-20"></div>
            <div className="flex justify-between p-2 text-sm">
              <div className="text-gray-500">Email</div>
              <div >{authUser.email}</div>
            </div>
            <div className="flex justify-between p-2 text-sm">
              <div className="text-gray-500">Ngày sinh</div>
              <div >{authUser.birthday?.split("T")[0] || "Chưa có thông tin"}</div>
            </div>
            <div className="flex justify-between p-2 text-sm">
              <div className="text-gray-500">Tạo tải khoản từ </div>
              <div>{authUser.createdAt?.split("T")[0]}</div>
            </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileComponent