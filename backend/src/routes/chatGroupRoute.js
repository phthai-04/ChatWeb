const express = require("express");
const {
    createGroupChat,
    fetchGroupChats,
    addToGroup,
    removeFromGroup,
    renameGroup,
    updateGroupChat,
    outGroupChat,
    deleteGroupChat,
} = require("../controllers/chatGroupController");
const loggedIn = require("../middleware/loggedIn");
const router = express.Router();

// 1. Tạo nhóm chat mới (Body: chatGroupName, users, chatGroupImage)
router.post("/", loggedIn, createGroupChat);

router.put("/update/:chatId",loggedIn,updateGroupChat)
router.put("/out",loggedIn,outGroupChat)
router.delete("/:chatGroupId",loggedIn,deleteGroupChat)
// 2. Lấy tất cả các nhóm chat mà user là thành viên

router.get("/", loggedIn, fetchGroupChats);

// 3. Đổi tên nhóm (Body: chatId, chatGroupName)
router.put("/rename", loggedIn, renameGroup);

// 4. Thêm thành viên vào nhóm (Body: chatId, userId)
router.put("/add-user", loggedIn, addToGroup);

// 5. Xóa thành viên khỏi nhóm (Body: chatId, userId)
router.put("/remove-user", loggedIn, removeFromGroup);

module.exports = router;