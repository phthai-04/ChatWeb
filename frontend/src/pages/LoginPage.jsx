import { Eye, EyeOff, Loader2 } from "lucide-react";
import GoogleLogo from "../assets/images/googleLogo.png";
import { Link } from "react-router-dom"; 
import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import toast from "react-hot-toast";
const LoginPage = () => {

  const [showPassword,setShowPassword]=useState(false);

  const{isLogging,loggingIn}=useAuthStore();
  const [formData,setFormData]=useState({
    email:"",
    password:"",
  })
  const validateForm=()=>{
    if(!formData.email.trim()) return toast.error("Hãy nhập email");
    if(!formData.password.trim()) return toast.error("Hãy nhập mật khẩu");

    return true;
  }
  const handleFormSubmit=(e)=>{
    e.preventDefault();

    const validated=validateForm();

    if(validated===true){
      return loggingIn(formData);
    }

  }
  return (
    <div className="flex justify-center items-center bg-gray-200">
      <div className="sm:w-lg w-[700px] bg-white flex flex-col justify-center gap-5 items-center min-h-screen p-2.5">
          <h1 className="text-3xl font-bold">WormChat</h1>
          <h1 className="text-2xl font-bold">Đăng nhập</h1>
          <div>
              <div className="mb-5">
                  <button className="flex justify-center items-center px-8 border-[0.5px] border-gray-600/50 rounded-full cursor-pointer hover:bg-gray-400/20 duration-200 ">
                    <img className="size-10" src={GoogleLogo}/>
                    <span className="font-bold">Đăng nhập ngay với Google</span>
                  </button>
              </div>
              <div className="flex items-center justify-center w-full">
                <span className="flex-1 h-px bg-gray-300 ml-5"></span>
                <p className="mx-3 text-xs text-gray-500 uppercase">Hoặc</p>
                <span className="flex-1 h-px bg-gray-300 mr-5"></span>
              </div>
          </div>
          <div className="w-[300px]">
            <form onSubmit={(e)=>handleFormSubmit(e)}>
              <div className="form-controll mb-2.5">
                <label className="mb-1.5 block">E-mail</label>
                <input 
                  type="text" 
                  className="w-full focus:outline-1 outline-gray-400 px-3.5 py-1.5 border border-gray-600 rounded-lg" 
                  placeholder="Nhập email của bạn..." 
                  value={formData.email}
                  onChange={(e)=>setFormData({...formData,email:e.target.value})}
                />
              </div>
              <div className="form-controll">
                <label className="mb-1.5 block">Mật khẩu</label>
                <div className="relative">
                  <input 
                    type={showPassword?"text":"password"} 
                    className="w-full focus:outline-1 outline-gray-400 pl-3.5 pr-5 py-1.5 border border-gray-600 rounded-lg"  
                    placeholder="Nhập mật khẩu của bạn..." 
                    value={formData.password}
                    onChange={(e)=>setFormData({...formData,password:e.target.value})}
                  />
                  <div className="absolute inset-y-0 z-2 right-0 pr-3 flex items-center">
                    <button type="button" onClick={()=>setShowPassword(!showPassword)}>
                      {
                        !showPassword?<Eye className="size-5 text-gray-500" />:<EyeOff className="size-5 text-gray-500"/>
                      }
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex justify-center mt-7">
                <button type="submit" className="flex items-center gap-1 text-white bg-gradient-to-r from-green-400 via-green-500 to-green-600 hover:bg-gradient-to-br shadow-lg shadow-green-800/50 font-bold rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2">
                  {
                    !isLogging?"Đăng nhập":(<><Loader2 className="animate-spin inline size-5"/>Loading...</>)
                  }
                </button>
              </div>
              <div className="flex justify-between px-2.5 mt-5">
                <Link to={"/register"} className="underline">Đăng ký</Link>
                <Link to={""} className="underline">Quên mật khẩu</Link>
              </div>
            </form>
          </div>
      </div>
    </div>
  )
}

export default LoginPage