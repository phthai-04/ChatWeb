import { X } from 'lucide-react'
import Dpic from "../assets/images/default_pic.png";
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from "react-router-dom";

const ProfileHeader = () => {
    const {authUser}=useAuthStore();
    const navigate = useNavigate(); 
    const goToHome = () => {
        navigate("/"); 
    };
  return (
    <div className='p-2.5 border-b border-base-300'>
        <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
                {/* Avata */}
                <div className='avatar'>
                    <div className='size-13 rounded-full relative cursor-pointer'>
                        <img src={authUser.avatar||Dpic} alt="dpic" />
                    </div>
                </div>

                {/* User info */}
                <div>
                    <h3 className="font-medium">{authUser.fullName}</h3>
                    <p className="text-sm text-base-content/70">
                    {authUser.email}
                    </p>
                </div>
            </div>
            {/* Close button */}
            <div className="flex gap-1.5 text-gray-700">
                <button onClick={()=>goToHome()} className="rounded-lg hover:bg-gray-200 p-2">
                    <X className="size-6"/>
                </button>
            </div>
        </div>
    </div>
  )
}

export default ProfileHeader