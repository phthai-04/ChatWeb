import { useRef, useState } from "react";
import { Image, Send, X, Paperclip, FileText, Film, Loader2, File } from "lucide-react";
import toast from "react-hot-toast";
import { useChatOneStore } from "../store/useChatOneStore";

const MessageInput = ({ replyMessage, setReplyMessage }) => {
  const [text, setText] = useState("");
  const [mediaPreviews, setMediaPreviews] = useState([]); // [{ preview, type, file, filename, mimetype, size }]
  const [isSending, setIsSending] = useState(false);
  const fileInputRef = useRef(null);

  const { sendMessageChatOne } = useChatOneStore();

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    
    // Nếu không có file (do reset) → thoát
    if (files.length === 0) return;

    // Kiểm tra tổng số file
    if (mediaPreviews.length + files.length > 10) {
      toast.error("Tối đa 10 file mỗi tin nhắn");
      return;
    }

    // Tạo mảng promise để đọc tất cả file
    const readPromises = files.map((file) => {
      return new Promise((resolve) => {
        // Kiểm tra kích thước
        if (file.size > 100 * 1024 * 1024) {
          toast.error(`${file.name} quá lớn! (tối đa 100MB)`);
          resolve(null);
          return;
        }

        const reader = new FileReader();
        reader.onload = () => {
          let type = "file";
          if (file.type.startsWith("image/")) type = "image";
          else if (file.type.startsWith("video/")) type = "video";

          resolve({
            preview: reader.result,
            type,
            filename: file.name,
            mimetype: file.type,
            size: file.size,
          });
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    });

    // Chờ tất cả file đọc xong
    const results = await Promise.all(readPromises);
    
    // Lọc bỏ file lỗi (null)
    const validPreviews = results.filter(Boolean);

    // Chỉ cập nhật nếu có file hợp lệ
    if (validPreviews.length > 0) {
      setMediaPreviews((prev) => [...prev, ...validPreviews]);
    }
  };

  const removeMedia = (index) => {
    setMediaPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = async (e) => {
    e.preventDefault();

    if (!text.trim() && mediaPreviews.length === 0) return;

    setIsSending(true);

    // Chuẩn bị dữ liệu gửi đi – CHỈ GỌI MAP 1 LẦN!
    const mediaToSend = mediaPreviews.map(m => ({
      base64: m.preview,
      type: m.type,           // "image" | "video" | "file"
      filename: m.filename,
      mimetype: m.mimetype,
      size: m.size,
    }));

    try {
      await sendMessageChatOne({
        text: text.trim() || undefined,
        mediaBase64: mediaToSend,  // ← Đúng format backend cần
        replyTo: replyMessage?._id || null,
      });

      // Reset form
      setText("");
      setMediaPreviews([]);
      setReplyMessage(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      console.error("Gửi tin nhắn thất bại:", err);
      toast.error("Gửi thất bại, thử lại!");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="p-4 border-t border-base-300 bg-base-100">
      {/* Reply Preview */}
      {replyMessage && (
        <div className="mb-3 flex items-center justify-between bg-base-200 rounded-lg p-3 text-sm">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-zinc-500">Đang trả lời</p>
            <p className="truncate font-medium">
              {replyMessage.text || (replyMessage.media?.length > 0 ? "Đã gửi tệp" : "Tin nhắn")}
            </p>
          </div>
          <button
            onClick={() => setReplyMessage(null)}
            className="ml-2 text-zinc-500 hover:text-red-500"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Media Preview Grid */}
      {mediaPreviews.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-3">
          {mediaPreviews.map((media, idx) => (
            <div key={idx} className="relative group">
              {media.type === "image" && (
                <img
                  src={media.preview}
                  alt="preview"
                  className="w-24 h-24 object-cover rounded-lg border border-zinc-600"
                />
              )}

              {media.type === "video" && (
                <div className="w-32 h-24 rounded-lg overflow-hidden border border-zinc-600 relative">
                  <video src={media.preview} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Film className="w-10 h-10 text-white" />
                  </div>
                </div>
              )}

              {media.type === "file" && (
                <div className="w-32 h-24 bg-base-200 rounded-lg border-2 border-dashed border-zinc-600 flex flex-col items-center justify-center p-3">
                  <File className="w-10 h-10 text-gray-500 mb-2" />
                  <p className="text-xs text-center truncate w-full px-2">{media.filename}</p>
                  <p className="text-xs text-zinc-500">
                    {(media.size / 1024 / 1024).toFixed(1)} MB
                  </p>
                </div>
              )}

              <button
                onClick={() => removeMedia(idx)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSend} className="flex items-end gap-3">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Aa..."
            className="input input-bordered w-full pr-12"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isSending}
          />
          <input
            type="file"
            multiple
            accept="image/*,video/*,.pdf,.doc,.docx,.txt,.zip,.rar,.mp3,.mp4"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Nút đính kèm */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="btn btn-circle btn-ghost"
          disabled={isSending}
        >
          <Paperclip className="w-6 h-6" />
        </button>


        {/* Nút gửi */}
        <button
          type="submit"
          disabled={(!text.trim() && mediaPreviews.length === 0) || isSending}
          className="btn btn-circle btn-success"
        >
          {isSending ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <Send className="w-6 h-6" />
          )}
        </button>
      </form>
    </div>
  );
};

export default MessageInput;