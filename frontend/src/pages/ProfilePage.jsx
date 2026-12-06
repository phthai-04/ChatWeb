import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import LeftSideBar from "../components/LeftSideBar";
import ProfileComponent from "../components/ProfileComponent";
import { useAuthStore } from "../store/useAuthStore";
import { useEffect } from "react";

const ProfilePage = () => {

  const navigate = useNavigate();

  const{authUser}=useAuthStore();

  useEffect(()=>{
    if(authUser.isBlock){
      navigate("/clocked");
    }
  },[authUser])

  return (
    <div className="h-screen flex flex-col">
      {/* <CallPhone /> */}
      <Header />
      <div className="flex-1 flex">
        <LeftSideBar />
        <ProfileComponent/>
      </div>
    </div>
  )
}

export default ProfilePage