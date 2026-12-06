const express= require("express");
const loggedIn = require("../middleware/loggedIn");
const { getMessageChatOne, sendMessageChatOne, recallMessage } = require("../controllers/messageController");
const router =express.Router();

router.get("/chat-one/:id",loggedIn,getMessageChatOne);
router.post("/send/:id",loggedIn,sendMessageChatOne);
router.put("/recall/:id",loggedIn,recallMessage);
module.exports=router;