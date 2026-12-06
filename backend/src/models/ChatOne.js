const mongoose = require("mongoose");
// user 1 laf người yêu cầu kết bạn
const chatOneSchema = new mongoose.Schema(
  {
    user1: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    user2: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

chatOneSchema.index({ user1: 1, user2: 1 }, { unique: true });

module.exports = mongoose.model("ChatOne", chatOneSchema);
