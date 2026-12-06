const express =require("express");
const loggedIn = require("../middleware/loggedIn");
const { requestChatOne, checkFriend, getChatOnesUsers, updateStatus, deletedChatOne } = require("../controllers/chatOneController");

const router=express.Router();
router.post("/new/:id",loggedIn,requestChatOne)
router.get("/check/:id",loggedIn,checkFriend)
router.get("/chatones-users",loggedIn,getChatOnesUsers)
router.put("/update",loggedIn,updateStatus);
router.delete("/deleted/:id",loggedIn, deletedChatOne);
module.exports= router;