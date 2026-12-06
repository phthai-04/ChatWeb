import { ArrowDownToLine, File, FileText, Image, Loader2, X, ZoomIn, ZoomOut } from "lucide-react";
import { useChatOneStore } from "../store/useChatOneStore"
import ChatHeader from "./ChatHeader"
import MessageInput from "./MessageInput"
import { useEffect, useRef } from "react";
import { useAuthStore } from "../store/useAuthStore";
import Dpic from "../assets/images/default_pic.png";
import CallPhone from "./CallPhone";
import { useState } from "react";
import ComboMessButton from "./ComboMessButton";
import { formatFileSize, formatMessageTime, parseTextToLinks } from "../lib/utils";
import ReviewImage from "./ReviewImage";
import toast from "react-hot-toast";
import { useCallVideoStore } from "../store/useCallVideoStore";

const ChatContainer = () => {
    const {chatOneSelected,isLoadingMessageData,messageChatOne,
        getMessageForChatOne,subscribeToMessages,unSubscribeToMessages,updateChatOneStatus}=useChatOneStore();
    const {call}=useCallVideoStore();
    const {authUser}=useAuthStore();
    const messageEndRef=useRef(null);
    const [replyMessage, setReplyMessage] = useState(null);

    const [imageUrlReview,setImageUrlReview]=useState(null);

    const prevMessagesLength = useRef(messageChatOne.length);    

    const rejectedChatOne=()=>{
        toast((t) => (
        <span className="flex items-center">
            Bạn thực sự muốn từ chối kết bạn?
            <button onClick={() => {
                updateChatOneStatus({chatOne_id:chatOneSelected._id,status:"rejected"});
                toast.dismiss(t.id)
            }}
            className="bg-red-500 text-gray-100 px-2 py-1 rounded-lg ml-1 font-semibold"
            >
            Đúng
            </button>
            <button onClick={() => {
                toast.dismiss(t.id)
            }}
            className="bg-gray-100 px-2 py-1 rounded-lg ml-1 font-semibold"
            >
            Không
            </button>
        </span>
        ));
    }

    useEffect(()=>{
        getMessageForChatOne(chatOneSelected._id);
        subscribeToMessages();

        return ()=>unSubscribeToMessages();
    },[getMessageForChatOne,chatOneSelected,subscribeToMessages,unSubscribeToMessages]);

    useEffect(()=>{
        if(messageEndRef.current && messageChatOne){
        if(messageChatOne.length > prevMessagesLength.current){
            messageEndRef.current.scrollIntoView({behavior:"smooth"});
        }
        prevMessagesLength.current = messageChatOne.length;
    }
    },[messageChatOne]);

    const renderMedia = (mediaArray) => {
        if (!mediaArray || mediaArray.length === 0) return null;
    
        const count = mediaArray.length;
    
        return (
          <div
            className={`grid gap-1 mt-2 rounded-lg overflow-hidden ${
              count === 1
                ? "grid-cols-1"
                : count === 2
                ? "grid-cols-2"
                : count <= 4
                ? "grid-cols-2"
                : "grid-cols-3"
            }`}
          >
            {mediaArray.map((item, idx) => (
              <div key={idx} className="relative group cursor-pointer p-0.5">
                {item.type === "image" && (
                  <button onClick={()=>setImageUrlReview(item.url)}>
                    <img
                      src={item.url}
                      alt=""
                      className="w-30 h-30 object-cover rounded-md max-h-72 shadow-md hover:ring-2 ring-gray-400"
                    />
                  </button>
                )}
    
                {item.type === "video" && (
                  <div className="relative bg-black rounded-md overflow-hidden">
                    <video src={item.url} controls className="w-full max-h-80" />
                  </div>
                )}
    
                {item.type === "file" && (
                  <a
                    href={`https://docs.google.com/viewer?url=${encodeURIComponent(item.url)}&embedded=true`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-base-200 rounded-lg bg-gray-200 hover:bg-gray-300 transition cursor-pointer"
                    >
                    <File  className="w-10 h-10 text-gray-500 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{item.filename}</p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(item.size)}
                      </p>
                    </div>
                  </a>
                )}
              </div>
            ))}
          </div>
        );
      };

  return (
    <div className="relative flex-1 flex flex-col">
        {
            imageUrlReview && <ReviewImage imageUrl={imageUrlReview} setImageUrl={setImageUrlReview}/>
        }
        <ChatHeader />
        
        {
            chatOneSelected.status==="pending" && chatOneSelected.role==="user2" && 
            <div className="flex justify-center bg-[#f7f7f9]">
                <div className="py-1 px-1 mt-1 bg-white shadow-sm rounded-lg">{chatOneSelected.userAnother.fullName} đã gửi cho bạn yêu cầu kết ban!
                    <button onClick={()=>updateChatOneStatus({chatOne_id:chatOneSelected._id,status:"accepted"})} className="mx-0.5 cursor-pointer px-2 py-1 text-gray-100 text-[14px] font-medium bg-green-500 rounded-lg border-none">Đồng ý</button>
                    <button onClick={()=>rejectedChatOne()} className="bg-red-500 cursor-pointer px-2 py-1 text-gray-100 text-[14px] font-medium rounded-lg border-none">Từ chối</button>
                </div>
            </div>
        }
        {
            chatOneSelected.status==="pending" && chatOneSelected.role==="user1" && 
            <div className="flex justify-center bg-[#f7f7f9]">
                <div className="py-1 px-1 mt-1 bg-white shadow-sm rounded-lg">Đang chờ {chatOneSelected.userAnother.fullName} đồng ý kết ban!
                </div>
            </div>
        }
        <div className="flex-1 overflow-auto p-3 bg-gray-200/30">
        {
            isLoadingMessageData?(<div className='flex flex-col items-center mt-5'><Loader2 className="animate-spin inline size-5"/><span className='animate-pulse'>Đang tải dữ liệu...</span></div>)
            :''
        }
        {
            messageChatOne.length>0?
                messageChatOne.map((messItem,idx)=>(
                <div key={idx} ref={messageEndRef} className={`flex ${messItem.senderId._id===authUser._id?"justify-end":"justify-start"}  items-center w-full group`}>
                    {
                        messItem.state!==1 && messItem.senderId._id===authUser._id?(
                            <div className="hidden group-hover:block">
                                <ComboMessButton setReplyMessage={setReplyMessage} message={messItem} />
                            </div>
                        ):''
                    }
                    <div  className={`chat ${messItem.senderId._id===authUser._id?"chat-end":"chat-start"}`}>
                        <div className="chat-image avatar">
                            <div className="w-10 rounded-full">
                            <img
                                alt="Tailwind CSS chat bubble component"
                                src={messItem.senderId.avatar||Dpic}
                            />
                            </div>
                        </div>
                        <div className="chat-header">
                            {messItem.senderId._id===authUser._id?"Bạn":messItem.senderId.fullName}
                            <time className="text-xs opacity-50">{formatMessageTime(messItem.createdAt)}</time>
                        </div>
                        <div className={`chat-bubble max-w-150`}>
                            {messItem.text && <div className={`${messItem.state===1?'text-gray-500':''}`}>{parseTextToLinks(messItem.text)}</div>}
                            {
                                messItem.replyTo&& messItem.state!==1? (
                                    <div className="inline-block p-2 mb-2 bg-gray-200 border-l-4 border-gray-300 rounded-md text-sm max-w-[240px]">
                                        
                                        {messItem.replyTo.image && (
                                            <img 
                                                src={messageChatOneItem.replyTo.image} 
                                                className="rounded-md max-w-[140px] mb-1"
                                            />
                                        )}

                                        {messItem.replyTo.text && (<>
                                            <p className="text-[10px]">{messItem.replyTo.senderId===authUser._id?"Bạn":chatOneSelected.userAnother.fullName}</p>
                                            <p className="text-gray-700 line-clamp-3">
                                                {messItem.replyTo.text}
                                            </p>
                                            </>
                                        )}
                                    </div>
                                ):''
                            }
                            {
                                renderMedia(messItem.media)
                            }
                        </div>
                        {/* {messageChatOneItem.image && (
                            <button onClick={()=>setImageUrlReview(messageChatOneItem.image)}>
                                <img src={messageChatOneItem.image} alt="Attachment" className="sm:max-w-[200px] rounded-md mb-2" />
                            </button>
                        )} */}
                        {/* <div className="chat-footer opacity-50">Seen</div> */}
                    
                    </div>
                    {
                        messItem.state!==1 && messItem.senderId._id!==authUser._id?(
                            <div className="hidden group-hover:block">
                                <ComboMessButton right={true} setReplyMessage={setReplyMessage} message={messItem} />
                            </div>
                        ):''
                    }
                </div>
            )):(<div className='flex items-center justify-center h-full'><span className='text-gray-600'>Bạn chưa có tin nhắn nào với {chatOneSelected.userAnother.fullName}</span></div>)
        }
            
        </div>
        <MessageInput replyMessage={replyMessage} setReplyMessage={setReplyMessage}/>
        
        {call ?(<CallPhone />):""}
    </div>
  )
}

export default ChatContainer