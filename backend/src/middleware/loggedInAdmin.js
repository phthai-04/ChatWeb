const jwt=require("jsonwebtoken");
const User = require("../models/User");

const loggedInAdmin=async(req,res,next)=>{
    try {
        const token=req.cookies.jwt;
        if(!token){
            return res.status(401).json({message:"Chưa đăng nhập"});
        }
        const decodeToken=jwt.verify(token,"jjjj");
        if(!decodeToken){
            return res.status(401).json({message:"Chưa đăng nhập"});
        }
    
        const user=await User.findById(decodeToken.userId).select("-password");
        if(!user){
            return res.status(404).json({message:"Không tìm thấy user"})
        }
        if(user.role!==0){
            return res.status(404).json({message:"Không thể cung cấp dữ liệu cho bạn"})
        }
        req.user=user;
        next();
    } catch (error) {
        console.log("Lỗi loggedIn middleware",error.message);
        res.status(500).json({message:"Lỗi server"});
    }
}
module.exports=loggedInAdmin;