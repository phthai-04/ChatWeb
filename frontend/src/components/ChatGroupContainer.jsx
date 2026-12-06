import { useEffect, useRef, useState } from "react";
import { useChatOneStore } from "../store/useChatOneStore"
import ChatGroupHeader from "./ChatGroupHeader";
import MessageInput from "./MessageInput";
import { useAuthStore } from "../store/useAuthStore";
import Dpic from "../assets/images/default_pic.png";
import { formatFileSize, formatMessageTime, parseTextToLinks } from "../lib/utils";
import ReviewImage from "./ReviewImage";
import ComboMessButton from "./ComboMessButton";
import { File, FileText, Key } from "lucide-react";

const ChatGroupContainer = () => {
  const {authUser}=useAuthStore();
  const {chatOneSelected,isLoadingMessageData,messageChatOne,
      getMessageForChatOne,subscribeToMessages,unSubscribeToMessages,updateChatOneStatus}=useChatOneStore();
  const [replyMessage, setReplyMessage] = useState(null);
  const [imageUrlReview,setImageUrlReview]=useState(null);
  const messageEndRef=useRef(null);
  const prevMessagesLength = useRef(messageChatOne.length); 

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
        <ChatGroupHeader />
        {
          imageUrlReview && <ReviewImage imageUrl={imageUrlReview} setImageUrl={setImageUrlReview}/>
        }
        <div className="flex-1 overflow-auto p-3 bg-gray-200/30">
          {
            messageChatOne.length!=0 && messageChatOne.map((messItem)=>(
              <div key={(messItem._id)} ref={messageEndRef} className={`flex ${messItem.senderId._id===authUser._id?"justify-end":"justify-start"}  items-center w-full group`}>
                {
                  messItem.state!==1 && messItem.senderId._id===authUser._id?(
                      <div className="hidden group-hover:block">
                          <ComboMessButton setReplyMessage={setReplyMessage} message={messItem} />
                      </div>
                  ):''
                }
                <div className={`chat ${messItem.senderId._id===authUser._id?"chat-end":"chat-start"}`}>
                  <div className="chat-image avatar">
                      <div className="w-10 rounded-full border border-gray-400">
                        <img
                            alt="Tailwind CSS chat bubble component"
                            src={messItem.senderId.avatar||Dpic}
                        />
                      </div>
                  </div>
                  <div className="chat-header">
                      {messItem.senderId._id===authUser._id?"Bạn":messItem.senderId.fullName}
                      {chatOneSelected.groupAdmin._id===messItem.senderId._id?<Key size={10} className="text-amber-400" />:''}
                      <time className="text-xs opacity-50">{formatMessageTime(messItem.createdAt)}</time>
                  </div>
                  <div className={`chat-bubble max-w-150`}>
                    {messItem.text && <div className={`${messItem.state===1?'text-gray-500':''}`}>{parseTextToLinks(messItem.text)}</div>}
                    {
                        messItem.replyTo && messItem.state!==1? (
                            <div className="inline-block p-2 mb-2 mt-1 bg-gray-200 border-l-4 border-gray-300 rounded-md text-sm max-w-[240px]">
                                
                                {messItem.replyTo.image && (
                                    <img 
                                        src={messItem.replyTo.image} 
                                        className="rounded-md max-w-[140px] mb-1"
                                    />
                                )}

                                {messItem.replyTo.text && (<>
                                    <p className="text-[10px]">{messItem.replyTo.senderId._id==authUser._id?"Bạn":messItem.replyTo.senderId.fullName}</p>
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
                  {/* {messItem.image && (
                      <button onClick={()=>setImageUrlReview(messItem.image)}>
                          <img src={messItem.image} alt="Attachment" className="sm:max-w-[200px] rounded-md mb-2" />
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
            ))
          }
        </div>
        <MessageInput replyMessage={replyMessage} setReplyMessage={setReplyMessage}/>
    </div>
  )
}

export default ChatGroupContainer