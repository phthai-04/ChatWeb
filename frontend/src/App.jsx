import { Navigate, Route, Routes } from "react-router-dom"
import LoginPage from "./pages/LoginPage"
import RegisterPage from "./pages/RegisterPage"
import HomePage from "./pages/HomePage"
import { useAuthStore } from "./store/useAuthStore"
import { useEffect } from "react"
import ProfilePage from "./pages/ProfilePage"
import { useCallVideoStore } from "./store/useCallVideoStore"
import ClockedPage from "./pages/ClockedPage"

function App() {
  const {authUser,checkLoggedIn}=useAuthStore();
  useEffect(()=>{
    checkLoggedIn();
  },[checkLoggedIn]);

  return (
    <div data-theme="light">
      <Routes>
        <Route path={"/"} element={authUser?<HomePage/>:<Navigate to={"/login"}/>}/>
        <Route path={"/login"} element={!authUser?<LoginPage/>:<Navigate to={"/"}/>}/>
        <Route path={"/register"} element={!authUser?<RegisterPage/>:<Navigate to={"/"}/>}/>
        <Route path={"/profile"} element={authUser?<ProfilePage/>:<Navigate to={"/login"}/>}/>
        <Route path={"/clocked"} element={authUser && authUser.isBlock===true?<ClockedPage/>:<Navigate to={"/login"}/>}/>
      </Routes>
    </div>
  )
}

export default App
