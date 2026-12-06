import { Navigate, Route, Routes } from "react-router-dom"
import LoginPage from "./pages/LoginPage"
import HomePage from "./pages/HomePage"
import { useAuthStore } from "./store/useAuthStore"
import { useEffect } from "react"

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
      </Routes>
    </div>
  )
}

export default App