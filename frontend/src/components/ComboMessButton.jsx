import {ArrowDownToLine, Copy, EllipsisVertical, Image, IterationCcw, MessageSquareQuote, Trash } from "lucide-react";
import { useState } from "react";
import { useChatOneStore } from "../store/useChatOneStore";
import toast from "react-hot-toast";
import { saveAs } from 'file-saver';

const ComboMessButton = ({message,right,setReplyMessage}) => {
    const [showMore,setShowMore]=useState(false);
    const {recallMessage}=useChatOneStore();

    const handleDownload = (imageUrl) => {
        const link = document.createElement("a");
        link.href = imageUrl;
        link.download = "image-from-worm.jpg"; // tên file khi tải về
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setShowMore(!showMore);
    };
    const handleDownloadAll = async (mediaArray) => {
        if (!mediaArray || mediaArray.length === 0) {
            toast.error("Không có file để tải!");
            return;
        }

        try {
            const successfulDownloads = [];
            const failedDownloads = [];

            // Duyệt từng file và tải bằng fetch + blob (100% không mở tab)
            for (let i = 0; i < mediaArray.length; i++) {
                const item = mediaArray[i];
                const filename = item.filename && item.filename.trim() && !item.filename.startsWith("..")
                    ? item.filename
                    : `file_${i + 1}_${item.type === "video" ? "video.mp4" : item.type === "image" ? "image.jpg" : "document"}`;

                try {

                    const response = await fetch(item.url);
                    if (!response.ok) throw new Error("Network error");

                    const blob = await response.blob();
                    const blobUrl = window.URL.createObjectURL(blob);

                    const link = document.createElement("a");
                    link.href = blobUrl;
                    link.download = filename;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);

                    // Dọn dẹp
                    window.URL.revokeObjectURL(blobUrl);

                    successfulDownloads.push(filename);

                    // Delay nhẹ tránh bị chặn popup
                    await new Promise(resolve => setTimeout(resolve, 400));
                } catch (err) {
                    failedDownloads.push(filename);
                    console.error("Lỗi tải:", filename, err);
                }
            }

            if (failedDownloads.length === 0) {
                toast.success(`Đã tải thành công ${successfulDownloads.length} tệp!`);
            } else if (successfulDownloads.length === 0) {
                toast.error("Tất cả tệp đều tải thất bại!");
            } else {
                toast(`Tải xong! Thành công: ${successfulDownloads.length}, Thất bại: ${failedDownloads.length}`, {
                    icon: 'ℹ️',
                    duration: 5000,
                });
            }

        } catch (error) {
            toast.error("Có lỗi xảy ra khi tải file!");
            console.error(error);
        }
    };

    const handleCopy= async()=>{
        try {
                if(message.text){
                    await navigator.clipboard.writeText(message.text);
                }
                if(message.image){
                    const img = new Image();
                    img.crossOrigin = "anonymous";
                    img.src = message.image;

                    img.onload = async () => {
                        const canvas = document.createElement("canvas");
                        canvas.width = img.width;
                        canvas.height = img.height;
                        const ctx = canvas.getContext("2d");
                        ctx.drawImage(img, 0, 0);
                    }
                    const blob = await new Promise((resolve) =>
                        canvas.toBlob(resolve, "image/png")
                    );

                    await navigator.clipboard.write([
                        new ClipboardItem({ "image/png": blob })
                    ]);
                }
                toast.success("Đã copy!");
                setShowMore(!showMore);
        } catch (err) {
            console.error("Copy thất bại", err);
        }
    }

  return (
     <div className="relative">
        <button onClick={()=>setShowMore(!showMore)} className="p-1 bg-gray-100 hover:bg-gray-200 rounded-3xl cursor-pointer">
            <EllipsisVertical size={12}/>
        </button>
        {
            showMore &&
            <div className={`absolute ${right?"left-[25px]":"right-[25px]"} -bottom-9 z-11 w-[150px] p-1 rounded-sm bg-white shadow-sm`}>
                {
                    message.text && message.media.length===0 &&
                    (<>
                        <button onClick={()=>setReplyMessage(message)} className="flex cursor-pointer w-full items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100"><MessageSquareQuote size={15}/>Trả lời tin nhắn</button>
                        <button onClick={()=>handleCopy()} className="flex cursor-pointer w-full items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100"><Copy size={15}/>Copy tin nhắn</button>
                    </>
                    )
                }
                {
                    message.media.length!==0?(
                        <button onClick={()=>handleDownloadAll(message.media)} className="flex cursor-pointer w-full items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100"><ArrowDownToLine  size={15}/>Tải tất cả</button>
                    ):''
                }
                {right?"":<button onClick={()=>recallMessage(message._id)} className="flex cursor-pointer w-full items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100"><IterationCcw size={15}/>Thu hồi</button>}
                <button className="flex cursor-pointer w-full text-red-600 items-center gap-1 text-[14px] p-1 rounded-sm bg-white hover:bg-gray-100"><Trash size={15}/>Xóa ở phía tôi</button>
            </div>
        }
    </div>
  )
}

export default ComboMessButton