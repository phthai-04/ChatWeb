const generateToken = require("../lib/utils");
const User=require("../models/User");
const bcrypt=require("bcryptjs");
const cloudinary=require("../lib/cloudinary");
const register=async(req,res)=>{
    const{fullName,email,password}=req.body;
    try {
        if(!fullName || !email || !password || !fullName.trim() || !email.trim() || !password.trim()){
            return res.status(400).json({message:"Tất cả thông tin đăng ký phải đầy đủ!"});
        }
        if(password.length<8){
            return res.status(400).json({message:"Mật khẩu phải có it nhất 8 kí tự"});
        }
        
        const user = await User.findOne({email})
    
        if(user){
            return res.status(400).json({message:"Email đã được sử dụng"});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser=new User({
            fullName,
            email,
            password:hashedPassword
        })
        if(newUser){
            newUser.save();
            generateToken(newUser._id,res);
            res.status(200).json({
                _id:newUser._id,
                email:newUser.email,
                fullName:newUser.fullName,
                profilePic:newUser.profilePic,
                birthday:newUser.birthday,
                role: newUser.role,
                isBlock: newUser.isBlock
            })
        }else{
            return res.status(400).json({message:"Không có thông tin tài khoản"})
    
        }
    } catch (error) {
        console.log("Lỗi ở resgister controller",error.message);
        res.status(500).json({message:"Lỗi server"});
    }
}
const login=async(req,res)=>{
    const{email,password}=req.body;
    try {
        if(!email || !password || !email.trim() || !password.trim()){
            return res.status(400).json({message:"Tất cả thông tin đăng nhập phải đầy đủ!"});
        }
       
        
        const user= await User.findOne({email,role:1})
        
    
        if(!user){
            return res.status(400).json({message:"Chưa có tài khoản được tạo từ email này"});
        }
        const passwordCorrect = await bcrypt.compare(password,user.password);
        if(passwordCorrect){
            generateToken(user._id,res);
            res.status(200).json({
                _id:user._id,
                email:user.email,
                fullName:user.fullName,
                profilePic:user.profilePic,
                birthday:user.birthday,
                role: user.role,
                isBlock: user.isBlock
            })
        }else{
            return res.status(400).json({message:"Tài khoản chưa được tạo"})
        }
    } catch (error) {
        console.log("Lỗi ở login controller",error.message);
        res.status(500).json({message:"Lỗi server"});
    }
}


const loginAdmin=async(req,res)=>{
    const{email,password}=req.body;
    try {
        if(!email || !password || !email.trim() || !password.trim()){
            return res.status(400).json({message:"Tất cả thông tin đăng nhập phải đầy đủ!"});
        }
       
        
        const user= await User.findOne({email,role:0})
        
    
        if(!user){
            return res.status(400).json({message:"Tài khoản không đúng"});
        }
        const passwordCorrect = await bcrypt.compare(password,user.password);
        if(passwordCorrect){
            generateToken(user._id,res);
            res.status(200).json({
                _id:user._id,
                email:user.email,
                fullName:user.fullName,
                profilePic:user.profilePic,
                birthday:user.birthday
            })
        }else{
            return res.status(400).json({message:"Tài khoản không đúng"})
        }
    } catch (error) {
        console.log("Lỗi ở loginAdmin controller",error.message);
        res.status(500).json({message:"Lỗi server"});
    }
}
const checkLoggedInAdmin=(req,res)=>{
    try {
        res.status(200).json(req.user)
    } catch (error) {
        console.log("Lỗi checkLoggedIn controller",error.message);
        res.status(500).json({message:"Lỗi server"});
    }
}
const getAllUser=async(req,res)=>{
    const user=req.user;
    if(user.role!==0){
        return res.status(400).json({message:"Hãy tha cho chúng tôi làm ơn!"});
    }
    const users=await User.find({role:1}).select("-password");

    res.status(200).json(users);
}
const blockUser=async(req,res)=>{
    const {userId}=req.body;
    const userBlocked=await User.findById(userId);
    if(!userBlocked){
        return
    }
    userBlocked.isBlock=true;
    await userBlocked.save();
    res.status(200).json(userBlocked);
}
const unBlockUser=async(req,res)=>{
    const {userId}=req.body;
    const userUnBlocked=await User.findById(userId);
    if(!userUnBlocked){
        return
    }
    userUnBlocked.isBlock=false;
    await userUnBlocked.save();
    res.status(200).json(userUnBlocked);
}

const checkLoggedIn=(req,res)=>{
    try {
        res.status(200).json(req.user)
    } catch (error) {
        console.log("Lỗi checkLoggedIn controller",error.message);
        res.status(500).json({message:"Lỗi server"});
    }
}
const updateAvatar= async (req,res)=>{
    try {
        const {profilePic}=req.body;
        const userId=req.user._id;

        if(!profilePic){
            return res.status(400).json({message:"Avatar is required"});
        }

        const uploadResponse =await cloudinary.uploader.upload(profilePic);
        const updatedUser=await User.findByIdAndUpdate(userId,{avatar:uploadResponse.secure_url},{new:true}).select("-password");
 
        res.status(200).json(updatedUser);

    } catch (error) {
        console.log("Error in updateAvatar controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
};
const updateBackgroundImage=async(req,res)=>{
    try {
        const {bgImage}=req.body;
        const userId=req.user._id;
        if(!bgImage){
            return res.status(400).json({message:"Background image is required"});
        }
        const uploadResponse=await cloudinary.uploader.upload(bgImage);
        const updatedUser=await User.findByIdAndUpdate(userId,{bgImage:uploadResponse.secure_url},{new:true}).select("-password");
        res.status(200).json(updatedUser);
    } catch (error) {
        console.log("Error in updateBackgroundImage controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
};

const logout=(req,res)=>{
    try {
        res.cookie("jwt","",{maxAge:0});
        res.status(200).json({message:"Logout successfully"})
    } catch (error) {
        console.log("Error in logout controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
};
const findUserByEmail=async(req,res)=>{
    try {
        const {email}=req.params;

        if(!email){
            return res.status(400).json({message:"Nothing to find"});
        }

        const user=await User.findOne({email}).select("-password");
        if(!user){
            res.status(404).json({message:"There is no account created with this email"});
            return;
        }
        res.status(200).json(user);

    } catch (error) {
        console.log("Error in updateAvatar controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
};
const updateProfile = async (req, res) => {
    try {
        const { fullName, email, birthday } = req.body;
        const userId = req.user._id;

        if (!fullName && !email && !birthday) {
            return res.status(400).json({ message: "Vui lòng cung cấp ít nhất một thông tin để cập nhật" });
        }

        if (email && email !== req.user.email) {
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(400).json({ message: "Email này đã được sử dụng" });
            }
        }

        const updatedData = {};
        if (fullName) updatedData.fullName = fullName.trim();
        if (email) updatedData.email = email.toLowerCase().trim();
        if (birthday) updatedData.birthday = birthday; 

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updatedData,
            { new: true, runValidators: true }
        ).select("-password");

        res.status(200).json(updatedUser);

    } catch (error) {
        console.log("Lỗi ở updateProfile controller", error.message);
        res.status(500).json({ message: "Lỗi server" });
    }
};

module.exports={
    register,checkLoggedIn,login,updateAvatar,
    updateBackgroundImage,findUserByEmail,logout,
    updateProfile,loginAdmin,checkLoggedInAdmin,
    getAllUser,blockUser,unBlockUser
}