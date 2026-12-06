// controllers/messageController.js
const Message = require("../models/Message");
const cloudinary = require("../lib/cloudinary");
const { getReceiverSocketId, io } = require("../lib/socket");

const getMessageChatOne = async (req, res) => {
  try {
    const { id: chatOneId } = req.params;
    const messages = await Message.find({ chatOneId })
      .sort({ createdAt: 1 })
      .populate("senderId")
      .populate({
        path: "replyTo",
        populate: { path: "senderId"}
      });
    res.status(200).json(messages);
  } catch (error) {
    console.log("Error getMessageChatOne:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const sendMessageChatOne = async (req, res) => {
  try {
    const senderId = req.user._id;
    const { text = "", mediaBase64 = [], replyTo, receiversId = [] } = req.body;
    const { id: chatOneId } = req.params;

    // Validate
    if (!text.trim() && mediaBase64.length === 0) {
      return res.status(400).json({ message: "Không có nội dung!" });
    }
    if (mediaBase64.length > 10) {
      return res.status(400).json({ message: "Tối đa 10 file mỗi tin nhắn!" });
    }

    const uploadedMedia = [];

    for (const item of mediaBase64) {
      const { base64, type, filename, size, mimetype } = item;

      // Kiểm tra kích thước
      const maxSize = type === "video" ? 100 * 1024 * 1024 : 25 * 1024 * 1024;
      if (size > maxSize) {
        continue; // hoặc có thể push vào mảng lỗi nếu muốn báo user
      }

      let resource_type = "image";
      if (type === "video") resource_type = "video";
      else if (type === "file") resource_type = "raw";

      const uploadResponse = await cloudinary.uploader.upload(base64, {
        resource_type,
        folder: "chat_media",
        timeout: 120000, // tăng timeout cho video
      }); 

      uploadedMedia.push({
        url: uploadResponse.secure_url,
        type,
        filename: filename || uploadResponse.original_filename || `file_${Date.now()}`,
        size: uploadResponse.bytes || size,
        duration: uploadResponse.duration || undefined, // chỉ có với video
      });
    }

    const newMessage = await Message.create({
      chatOneId,
      senderId,
      text: text.trim(),
      media: uploadedMedia,        // ← ĐÚNG RỒI, lưu vào mảng media
      replyTo: replyTo || null,
      state: 0
    });

    const populatedMessage = await Message.findById(newMessage._id)
      .populate("senderId")
      .populate({
        path: "replyTo",
        populate: { path: "senderId"}
      });

    // Gửi socket cho tất cả người trong phòng + chính mình
    const allUserIds = [...receiversId, senderId.toString()];
    allUserIds.forEach(userId => {
      const socketId = getReceiverSocketId(userId);
      if(socketId) io.to(socketId).emit("newMessage", populatedMessage);
    });

    return res.status(201).json(populatedMessage);
  } catch (error) {
    console.error("Lỗi gửi tin nhắn:", error.message);
    console.log(error);
    return res.status(500).json({ message: "Gửi tin nhắn thất bại" });
  }
};

// SỬA LẠI recallMessage CHO PHÙ HỢP VỚI MODEL MỚI
const recallMessage = async (req, res) => {
  try {
    const senderId = req.user._id;
    const { message_id, receiversId = [] } = req.body;

    // Chỉ người gửi mới được thu hồi
    const message = await Message.findOne({ _id: message_id, senderId });
    if (!message) {
      return res.status(403).json({ message: "Không có quyền hoặc tin nhắn không tồn tại" });
    }

    const updatedMessage = await Message.findByIdAndUpdate(
      message_id,
      {
        text: "Tin nhắn đã được thu hồi",
        media: [],        // ← XÓA HẾT FILE
        state: 1          // ← Đánh dấu đã thu hồi
      },
      { new: true }
    )
      .populate("senderId")
      .populate({
        path: "replyTo",
        populate: { path: "senderId"}
      });

    // Gửi socket thông báo thu hồi
    [...receiversId, senderId.toString()].forEach(userId => {
      const socketId = getReceiverSocketId(userId);
      if (socketId) {
        io.to(socketId).emit("recallMessage", updatedMessage);
      }
    });

    return res.status(200).json(updatedMessage);
  } catch (error) {
    console.error("Lỗi thu hồi:", error.message);
    return res.status(500).json({ message: "Thu hồi thất bại" });
  }
};

module.exports = {
  getMessageChatOne,
  sendMessageChatOne,
  recallMessage
};