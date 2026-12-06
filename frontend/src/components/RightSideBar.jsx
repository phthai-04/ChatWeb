import { Loader2, Search, User, Users } from 'lucide-react'
import Dpic from "../assets/images/default_pic.png";
import { useMemo, useState } from 'react';
import FindUser from './FindUser';
import { useChatOneStore } from '../store/useChatOneStore';
import { useEffect } from 'react';
import MakeGroup from './MakeGroup';
import { useAuthStore } from '../store/useAuthStore';
import toast from 'react-hot-toast';

const RightSideBar = () => {
    const [showFind,setShowFind]=useState(false);
    const {isGettingData,rightSibarData,getDataForRightSibar,addNewChatToRightSibar,setChatOneSelected,chatOneSelected,refreshRiSideBarData}=useChatOneStore();
    const [showCreateGroup,setShowCreateGroup]=useState(false);
    const [activeTab, setActiveTab] = useState("all");
    const [searchQuery, setSearchQuery] = useState("")
    const {socket}=useAuthStore();
    useEffect(()=>{
        getDataForRightSibar();
    },[getDataForRightSibar])

    useEffect(()=>{
        const handleFriendRequest = (data) => {
            toast.success("Bạn có yêu cầu kết bạn mới!")
            addNewChatToRightSibar(data);
        };

        socket.on("friendRequest", handleFriendRequest);

        return () => {
            socket.off("friendRequest", handleFriendRequest);
        };
    },[])
    useEffect(()=>{
        const handleFriendRequestResult = (data) => {
            if(data.status=="accepted"){
                toast.success(`Bạn đã được ${data.userName} đồng ý kết bạn!`);
            }else{
                toast.error(`${data.userName} đã từ chối kết bạn!`)
            }
            refreshRiSideBarData(data.chatOne);
        };

        socket.on("friendRequestResult", handleFriendRequestResult);

        return () => {
            socket.off("friendRequestResult", handleFriendRequestResult);
        };
    },[])
    const filteredByTab = useMemo(() => {
        return rightSibarData.filter(item => {
            if (activeTab === "friends") {
                return !item.isGroupChat && item.status === "accepted";
            }
            if (activeTab === "groups") {
                return item.isGroupChat === true;
            }
            if (activeTab === "strangers") {
                return !item.isGroupChat && item.status !== "accepted";
            }
            return true; 
        });
    }, [rightSibarData, activeTab]);

    const searchedData = useMemo(() => {
        if (!searchQuery.trim()) return filteredByTab;

        const query = searchQuery.toLowerCase();

        return filteredByTab.filter(item => {
            if (item.isGroupChat) {
                return item.chatGroupName?.toLowerCase().includes(query);
            } else {
                const fullName = item.userAnother?.fullName?.toLowerCase() || "";
                const email = item.userAnother?.email?.toLowerCase() || "";
                return fullName.includes(query) || email.includes(query);
            }
        });
    }, [filteredByTab, searchQuery]);

  return (
    <div className='p-2 shadow-md overflow-hidden'>
        {
            showCreateGroup && 
            <MakeGroup setShowCreateGroup={setShowCreateGroup}/>
        }
        <div className='border-b-2 border-gray-200 mb-0.5 pb-2'>
            <div className='flex items-center gap-0.5 justify-center'>
                <label className="flex items-center relative">
                    <div className='absolute inset-x-0 left-0'>
                        <Search className='pl-1 size-5 text-gray-500' />
                    </div>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Tên hoặc email..."
                        className="grow p-1 pl-6 outline-none border border-gray-400 rounded"
                    />
                </label>
                <button onClick={()=>setShowFind(!showFind)} className='p-1 rounded hover:bg-gray-200 cursor-pointer'>
                    <User className='size-5 text-gray-600'/>
                </button>
                <button className='p-1 rounded hover:bg-gray-200 cursor-pointer'>
                    <Users onClick={()=>setShowCreateGroup(true)} className='size-5 text-gray-600'/>
                </button>
            </div>
            <div className='flex gap-2 mt-2'>
                <button onClick={() => setActiveTab("all")} className={`${activeTab==="all"?"text-green-500":"text-gray-300"} font-semibold text-sm`}>Tất cả</button>
                <button onClick={() => setActiveTab("friends")} className={`${activeTab==="friends"?"text-green-500":"text-gray-300"} font-semibold text-sm`}>Bạn</button>
                <button onClick={() => setActiveTab("groups")} className={`${activeTab==="groups"?"text-green-500":"text-gray-300"} font-semibold text-sm`}>Nhóm</button>
                <button onClick={() => setActiveTab("strangers")} className={`${activeTab==="strangers"?"text-green-500":"text-gray-300"} font-semibold text-sm`}>Người lạ</button>
            </div>
        </div>

        <div className='w-80 overflow-y-auto'>
            {showFind?(<FindUser setShowFind={setShowFind} />):""}
            {/* _id: chatOne._id,
            status: chatOne.status,
            role,
            userAnother, */}
            {
                isGettingData?(<div className='flex flex-col items-center mt-5'><Loader2 className="animate-spin inline size-5"/><span className='animate-pulse'>Đang tải dữ liệu...</span></div>)
                :"" 
            }
            {
                searchedData.length===0 && !isGettingData &&
                <div className='py-3 text-center text-gray-400'>Trống</div>
            }
            {
                searchedData.length!=0 && searchedData.map((dataItem,idx)=>
                    (
                        dataItem.isGroupChat?(
                            <button onClick={()=>setChatOneSelected(dataItem)} key={idx} className="block w-full mb-1">
                                <div className={`flex items-center gap-2 px-3 py-2 ${chatOneSelected?._id===dataItem._id?"bg-gray-300/30":""} hover:bg-gray-300/30 duration-200`}>
                                    <div>
                                        <img className="size-12 rounded-full" src={dataItem.chatGroupImage||Dpic} alt="profile"/>
                                    </div>
                                    <div className="text-start flex-1">
                                        <div className='flex justify-between'>
                                            <h3>{dataItem.chatGroupName}</h3>
                                            {/* <h5 className='text-[12px] text-gray-400'>2 giờ</h5> */}
                                        </div>
                                        
                                    </div>
                                </div>
                            </button>
                        ):(
                            <button onClick={()=>setChatOneSelected(dataItem)} key={idx} className="block w-full mb-1">
                                <div className={`flex items-center gap-2 px-3 py-2 ${chatOneSelected?._id===dataItem._id?"bg-gray-300/30":""} hover:bg-gray-300/30 duration-200`}>
                                    <div>
                                        <img className="size-12 rounded-full" src={dataItem.userAnother.avatar||Dpic} alt="profile"/>
                                    </div>
                                    <div className="text-start flex-1">
                                        <div className='flex justify-between'>
                                            <h3>{dataItem.userAnother.fullName}</h3>
                                            {/* <h5 className='text-[12px] text-gray-400'>2 giờ</h5> */}
                                        </div>
                                        {dataItem.status==="pending" && dataItem.role==="user2"?(<span className="text-[14px] text-gray-400">Đã gửi đến yêu cầu kết bạn</span>):""}
                                        {dataItem.status==="pending" && dataItem.role==="user1"?(<span className="text-[14px] text-gray-400">Bạn đã gửi đi yêu cầu kết bạn</span>):""}
                                        {dataItem.status==="rejected"?(<span className="text-[14px] text-gray-400">Người lạ</span>):""}
                                        {dataItem.status==="accepted"?(<span className="text-[14px] text-gray-400">{dataItem.userAnother.email}</span>):""}
                                    </div>
                                </div>
                            </button>
                        )
                    )
                )
            }
            
        </div>
        
    </div>
  )
}

export default RightSideBar