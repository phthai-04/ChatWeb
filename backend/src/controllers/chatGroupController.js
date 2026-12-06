const ChatGroup = require("../models/ChatGroup");
const Message = require("../models/Message");
const User = require("../models/User");
const cloudinary = require("../lib/cloudinary"); // Giả sử bạn đã có thư viện upload

/**
 * @desc    Tạo mới một nhóm chat
 * @route   POST /api/chat-group
 * @access  Private (Cần đăng nhập)
 */
const createGroupChat = async (req, res) => {
    try {
        let { chatGroupName, users, chatGroupImage } = req.body;
        const groupAdmin = req.user._id;

        if (!chatGroupName || !users || users.length < 1) {
            return res.status(400).json({ message: "Vui lòng cung cấp tên nhóm và ít nhất một thành viên khác." });
        }

        // Đảm bảo users là một mảng và thêm admin vào
        if (!Array.isArray(users)) {
            users = JSON.parse(users); // Xử lý trường hợp chuỗi JSON
        }
        
        // Thêm người tạo nhóm vào danh sách thành viên nếu chưa có
        if (!users.includes(groupAdmin.toString())) {
            users.push(groupAdmin.toString());
        }

        if (users.length < 2) {
            return res.status(400).json({ message: "Nhóm cần tối thiểu 2 thành viên (bao gồm cả bạn)." });
        }

        // 1. Xử lý upload ảnh nhóm lên Cloudinary (nếu có)
        let imageUrl = "https://placehold.co/100x100/A0D2EB/FFFFFF?text=GROUP"; // Ảnh mặc định
        if (chatGroupImage) {
            const uploadResponse = await cloudinary.uploader.upload(chatGroupImage, {
                folder: "group_avatars",
            });
            imageUrl = uploadResponse.secure_url;
        }

        // 2. Tạo nhóm chat
        const groupChat = await ChatGroup.create({
            chatGroupName,
            chatGroupImage: imageUrl,
            users,
            groupAdmin: groupAdmin,
            isGroupChat: true,
        });

        // 3. Lấy thông tin nhóm đã tạo để trả về client
        const fullGroupChat = await ChatGroup.findOne({ _id: groupChat._id })
            .populate("users", "-password") // Lấy thông tin chi tiết thành viên
            .populate("groupAdmin", "-password"); // Lấy thông tin chi tiết Admin

        res.status(200).json(fullGroupChat);

    } catch (error) {
        console.error("Lỗi khi tạo nhóm chat:", error.message);
        res.status(500).json({ message: "Lỗi server nội bộ." });
    }
};

/**
 * @desc    Lấy tất cả các nhóm chat mà người dùng là thành viên
 * @route   GET /api/chat-group
 * @access  Private (Cần đăng nhập)
 */
const fetchGroupChats = async (req, res) => {
    try {
        const userId = req.user._id;

        // Tìm tất cả ChatGroup mà người dùng hiện tại là thành viên
        const chats = await ChatGroup.find({
            users: { $elemMatch: { $eq: userId } },
            isGroupChat: true, // Chỉ lấy nhóm chat (tránh nhầm với ChatOne nếu bạn hợp nhất sau này)
        })
            .populate("users", "-password")
            .populate("groupAdmin", "-password")
            .populate("latestMessage")
            .sort({ updatedAt: -1 });

        // Populate thông tin người gửi của latestMessage (nếu có)
        const results = await User.populate(chats, {
            path: "latestMessage.senderId",
            select: "fullName avatar email",
        });

        res.status(200).json(results);

    } catch (error) {
        console.error("Lỗi khi lấy nhóm chat:", error.message);
        res.status(500).json({ message: "Lỗi server nội bộ." });
    }
};
const updateGroupChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { chatGroupName, chatGroupImage, users } = req.body; // chatGroupImage là base64, users là array of user IDs
        const requesterId = req.user._id;

        const chat = await ChatGroup.findById(chatId);

        if (!chat) {
            return res.status(404).json({ message: "Không tìm thấy nhóm." });
        }

        // 1. Kiểm tra quyền Admin
        // Cho phép cập nhật nếu là Admin
        if (chat.groupAdmin.toString() !== requesterId.toString()) {
            return res.status(403).json({ message: "Bạn không phải quản trị viên của nhóm này để thực hiện cập nhật." });
        }
        // 3. Xây dựng đối tượng update
        let updateFields = {};

        // Cập nhật Tên nhóm
        if (chatGroupName && chatGroupName.trim().length >= 3 && chatGroupName !== chat.chatGroupName) {
            updateFields.chatGroupName = chatGroupName;
        }

        // Cập nhật Ảnh nhóm (chỉ khi nhận được base64 mới)
        if (chatGroupImage && chatGroupImage.startsWith('data:')) {
            // Logic upload ảnh: xóa ảnh cũ (nếu có) và upload ảnh mới
            const uploadResponse = await cloudinary.uploader.upload(chatGroupImage, {
                folder: "group_avatars",
            });
            updateFields.chatGroupImage = uploadResponse.secure_url;
        }

        // Cập nhật Thành viên (thay thế hoàn toàn danh sách thành viên mới)
        if (users) {
            updateFields.users = users; 
        }

        // 4. Thực hiện cập nhật Mongoose
        if (Object.keys(updateFields).length > 0) {
            const updatedChat = await ChatGroup.findByIdAndUpdate(
                chatId,
                updateFields,
                { new: true, runValidators: true }
            )
            .populate("users", "-password")
            .populate("groupAdmin", "-password")
            .populate("latestMessage");

             // Populate thông tin người gửi của latestMessage (nếu có)
             const results = await User.populate(updatedChat, {
                path: "latestMessage.senderId",
                select: "fullName avatar email",
             });

             return res.status(200).json(results);
        } else {
            // Không có trường nào cần cập nhật, trả về nhóm hiện tại
            const fullChat = await ChatGroup.findById(chatId)
                .populate("users", "-password")
                .populate("groupAdmin", "-password")
                .populate("latestMessage");
            
            const results = await User.populate(fullChat, {
                path: "latestMessage.senderId",
                select: "fullName avatar email",
            });
            
            return res.status(200).json(results);
        }

    } catch (error) {
        console.error("Lỗi khi cập nhật nhóm chat:", error.message);
        res.status(500).json({ message: "Lỗi server nội bộ." });
    }
};
const outGroupChat=async(req,res)=>{
    try {
        const userIdOut = req.user._id;
        const {chatGroupId}=req.body;
        console.error("userIdOut",userIdOut);
        console.error("chatGroupId",chatGroupId);
        const group = await ChatGroup.findByIdAndUpdate(
        chatGroupId,
        { $pull: { users: userIdOut } }, 
        { new: true }
        );
        if(!group){
            return res.status(404).json({message:"Không tìm thấy group chat"});
        }
        res.status(200).json(group);
    } catch (error) {
        console.error("Lỗi outGroupChat:", error.message);
        res.status(500).json({ message: "Lỗi server nội bộ." });
    }
}
const deleteGroupChat = async (req, res) => {
    try {
        const { chatGroupId } = req.params;
        const requesterId = req.user._id;
        console.log(chatGroupId);
        // 1. Lấy group
        const group = await ChatGroup.findById(chatGroupId);
        if (!group) {
            return res.status(404).json({ message: "Không tìm thấy group chat." });
        }
        
        // 2. Kiểm tra quyền admin
        if (group.groupAdmin.toString() !== requesterId.toString()) {
            return res.status(403).json({ message: "Bạn không phải quản trị viên của nhóm này." });
        }
        await Message.deleteMany({chatOneId:chatGroupId});

        // 4. Xóa group chính
        await ChatGroup.findByIdAndDelete(group._id);

        return res.status(200).json(group);

    } catch (error) {
        console.error("Lỗi deleteGroupChat:", error.message);
        res.status(500).json({ message: "Lỗi server nội bộ." });
    }
};
/**
 * @desc    Đổi tên nhóm chat
 * @route   PUT /api/chat-group/rename
 * @access  Private (Chỉ Admin nhóm)
 */
const renameGroup = async (req, res) => {
    try {
        const { chatId, chatGroupName } = req.body;
        const userId = req.user._id;

        if (!chatId || !chatGroupName || chatGroupName.trim().length < 3) {
            return res.status(400).json({ message: "ID nhóm và tên nhóm hợp lệ là bắt buộc." });
        }

        const chat = await ChatGroup.findById(chatId);

        if (!chat) {
            return res.status(404).json({ message: "Không tìm thấy nhóm." });
        }

        // Chỉ Admin nhóm mới được đổi tên
        if (chat.groupAdmin.toString() !== userId.toString()) {
            return res.status(403).json({ message: "Bạn không phải quản trị viên của nhóm này." });
        }

        const updatedChat = await ChatGroup.findByIdAndUpdate(
            chatId,
            { chatGroupName },
            { new: true }
        )
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        res.json(updatedChat);

    } catch (error) {
        console.error("Lỗi khi đổi tên nhóm:", error.message);
        res.status(500).json({ message: "Lỗi server nội bộ." });
    }
};

/**
 * @desc    Thêm thành viên vào nhóm chat
 * @route   PUT /api/chat-group/add-user
 * @access  Private (Chỉ Admin nhóm)
 */
const addToGroup = async (req, res) => {
    try {
        const { chatId, userId } = req.body;
        const adminId = req.user._id;

        if (!chatId || !userId) {
            return res.status(400).json({ message: "ID nhóm và ID người dùng là bắt buộc." });
        }

        const chat = await ChatGroup.findById(chatId);

        if (!chat) {
            return res.status(404).json({ message: "Không tìm thấy nhóm." });
        }

        // Chỉ Admin nhóm mới được thêm thành viên
        if (chat.groupAdmin.toString() !== adminId.toString()) {
            return res.status(403).json({ message: "Bạn không phải quản trị viên của nhóm này." });
        }

        // Kiểm tra xem thành viên đã có trong nhóm chưa
        if (chat.users.map(u => u.toString()).includes(userId)) {
             return res.status(400).json({ message: "Người dùng này đã là thành viên của nhóm." });
        }


        const updatedChat = await ChatGroup.findByIdAndUpdate(
            chatId,
            { $push: { users: userId } },
            { new: true }
        )
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        res.json(updatedChat);

    } catch (error) {
        console.error("Lỗi khi thêm thành viên:", error.message);
        res.status(500).json({ message: "Lỗi server nội bộ." });
    }
};

/**
 * @desc    Xóa thành viên khỏi nhóm chat
 * @route   PUT /api/chat-group/remove-user
 * @access  Private (Chỉ Admin nhóm hoặc tự rời khỏi)
 */
const removeFromGroup = async (req, res) => {
    try {
        const { chatId, userId } = req.body;
        const requesterId = req.user._id;

        if (!chatId || !userId) {
            return res.status(400).json({ message: "ID nhóm và ID người dùng là bắt buộc." });
        }

        const chat = await ChatGroup.findById(chatId);

        if (!chat) {
            return res.status(404).json({ message: "Không tìm thấy nhóm." });
        }

        // Logic kiểm tra quyền xóa:
        // 1. Phải là Admin nhóm (để xóa người khác)
        // HOẶC
        // 2. Phải là chính người dùng đó muốn tự rời nhóm (userId == requesterId)
        if (chat.groupAdmin.toString() !== requesterId.toString() && userId.toString() !== requesterId.toString()) {
            return res.status(403).json({ message: "Bạn không có quyền xóa người dùng này." });
        }

        // Người dùng cuối cùng không thể bị xóa (nhóm phải có ít nhất 1 thành viên)
        if (chat.users.length === 1) {
             return res.status(400).json({ message: "Nhóm phải có ít nhất một thành viên." });
        }
        
        const updatedChat = await ChatGroup.findByIdAndUpdate(
            chatId,
            { $pull: { users: userId } },
            { new: true }
        )
            .populate("users", "-password")
            .populate("groupAdmin", "-password");

        res.json(updatedChat);

    } catch (error) {
        console.error("Lỗi khi xóa thành viên:", error.message);
        res.status(500).json({ message: "Lỗi server nội bộ." });
    }
};

module.exports = {
    createGroupChat,
    fetchGroupChats,
    updateGroupChat,
    outGroupChat,
    deleteGroupChat,
    addToGroup,
    removeFromGroup,
    renameGroup,
};