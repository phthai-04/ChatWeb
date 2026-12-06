import { useEffect } from "react";
import { useAuthStore } from "../store/useAuthStore"
import Dpic from "../assets/images/default_pic.png"
import toast from "react-hot-toast";
const HomePage = () => {

    const {getAllUser,isGettingData,listUser,blockUser,unBlockUser}=useAuthStore();

    const handleBlock=(userId)=>{
        toast((t) => (
            <span className="flex items-center">
                Bạn thực sự muốn khóa tài khoản này?
                <button onClick={() => {
                    blockUser(userId);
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

    const handleUnBlock=(userId)=>{
        toast((t) => (
            <span className="flex items-center">
                Bạn thực sự muốn kích hoạt lại tài khoản này?
                <button onClick={() => {
                    unBlockUser(userId);
                    toast.dismiss(t.id)
                }}
                className="bg-green-500 text-gray-100 px-2 py-1 rounded-lg ml-1 font-semibold"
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

    useEffect(()=>{
        getAllUser();
    },[])
  return (
    <div className="flex justify-center w-full">
        <div>
            <h1 className="font-semibold py-5">Danh sách người dùng</h1>
            {
                listUser.length!==0 &&
                listUser.map((user,idx)=>(

                    <div key={idx} className="block w-full mb-2 shadow-md">
                        <div className={`flex items-center rounded-sm bg-gray-100 gap-2 px-3 py-2 duration-200`}>
                            <div className="">
                                <img className="size-12 rounded-full" src={user.avatar || Dpic} alt="profile"/>
                            </div>
                            <h3 className="w-100">Name: {user.fullName}</h3>
                            <h3 className="w-100">Email: {user.email}</h3>
                            <div>
                                <h4 className="w-100">Trạng thái tài khoản: {user.isBlock===false?"Hoạt động":"Bị khóa"}</h4>
                            </div>
                            <div>
                                {
                                    user.isBlock===false?(
                                        <button onClick={()=>handleBlock(user._id)} type="button" className="text-white w-30 bg-gradient-to-r from-red-400 via-red-500 to-red-600 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-red-300 dark:focus:ring-red-800 font-medium rounded-base text-sm px-4 py-2.5 text-center leading-5">Khóa</button>
                                    ):(
                                        <button onClick={()=>handleUnBlock(user._id)} type="button" className="text-white w-30 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-base text-sm px-4 py-2.5 text-center leading-5">Kích hoạt</button>
                                    )
                                }
                            </div>
                        </div>
                    </div>
                ))
            }
            {
                listUser.length===0 &&
                <h3>Không có người dùng nào</h3>
            }
        </div>
    </div>
  )
}

export default HomePage