const express=require("express");
const {register,login, checkLoggedIn, updateAvatar,updateBackgroundImage, findUserByEmail, logout, updateProfile, loginAdmin, checkLoggedInAdmin, getAllUser, blockUser, unBlockUser}=require("../controllers/authController");
const loggedIn = require("../middleware/loggedIn");
const loggedInAdmin = require("../middleware/loggedInAdmin");
const router=express.Router();

router.post("/register",register)
router.post("/login",login)
router.get("/check",loggedIn,checkLoggedIn)
router.put("/update-avatar",loggedIn,updateAvatar)
router.put("/update-background-image",loggedIn,updateBackgroundImage)
router.get("/find-user/:email",findUserByEmail)
router.post("/logout", logout)
router.put("/update-profile", loggedIn, updateProfile);


router.post("/login-admin",loginAdmin)
router.get("/check-admin",loggedInAdmin,checkLoggedInAdmin)
router.get("/admin/all",loggedInAdmin,getAllUser)
router.put("/admin/block-user",loggedInAdmin,blockUser)
router.put("/admin/unblock-user",loggedInAdmin,unBlockUser)
module.exports=router