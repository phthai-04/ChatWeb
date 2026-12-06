import { Mic, MicOff, PhoneOff, Target, Video, VideoOff } from "lucide-react"
import Da from "../assets/images/default_pic.png";
import { useEffect, useState } from "react";
import { useRef } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatOneStore } from "../store/useChatOneStore";
import { useCallVideoStore } from "../store/useCallVideoStore";
import toast from "react-hot-toast";
const CallPhone = () => {
  const configuration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' }
    ]
  };
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  
  const localVideo=useRef(null);
  const remoteVideo=useRef(null);
  
  const {authUser,socket}=useAuthStore();
  const {chatOneSelected}=useChatOneStore();
  const [anotherUserAccepted,setAnotherUserAccepted]=useState(false);
  const [callSuccess,setCallSuccess]=useState(false);
  const [isMuted, setIsMuted] = useState(false);       
  const [isVideoOff, setIsVideoOff] = useState(false);
  const {setCall}=useCallVideoStore()
  let start=false;

  const toggleMute = () => {
    if (!localStreamRef.current) return;
    const audioTrack = localStreamRef.current.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setIsMuted(!audioTrack.enabled);
    }
  };
  const toggleVideo = () => {
    if (!localStreamRef.current) return;
    const videoTrack = localStreamRef.current.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setIsVideoOff(!videoTrack.enabled);
    }
  };
  const stopAllStreams = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(t => t.stop());
    }
  
    if (localVideo.current) {
      const src = localVideo.current.srcObject;
      if (src) {
        src.getTracks().forEach(t => t.stop());
      }
      localVideo.current.srcObject = null;
    }
  };
  const startCallVideo= async()=>{
    try {
      stopAllStreams();
      localStreamRef.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localVideo.current.srcObject = localStreamRef.current;
      console.log('Camera on');
      pcRef.current = new RTCPeerConnection(configuration);
      console.log('Created RTCPeerConnection');

      pcRef.current.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("videoCallRequest",{ type: 'candidate', candidate: event.candidate ,targetId:chatOneSelected.userAnother._id,begin:authUser._id});
          console.log('Sent local ICE candidate');
        }
      };

      pcRef.current.ontrack = (event) => {
        console.log('Remote track received');
        remoteVideo.current.srcObject = event.streams[0];
      };

      pcRef.current.onconnectionstatechange = () => {
        console.log('Connection state: ' + pcRef.current.connectionState);
      };
      // Thêm các track lên peer connection
      localStreamRef.current.getTracks().forEach(track => pcRef.current.addTrack(track, localStreamRef.current));
      
      const offer = await pcRef.current.createOffer();
      await pcRef.current.setLocalDescription(offer);
      socket.emit("videoCallRequest",{ type: 'offer', sdp: pcRef.current.localDescription ,target:chatOneSelected.userAnother._id,begin:authUser._id});
      console.log('Sent offer');

    } catch (err) {
      console.error('getUserMedia error', err);
      alert('Không thể truy cập camera/microphone: ' + err.message);
    }
  }
  const subscribeToVideoCall=async()=>{
    socket.on("videoCallResponse",async(msg)=>{
      setAnotherUserAccepted(true);
      try {
        if (msg.type === 'offer') {
          // Nếu chưa có peer connection, tạo
          if (!pcRef.current){
            pcRef.current = new RTCPeerConnection(configuration);
            console.log('Created RTCPeerConnection / be called');

            pcRef.current.onicecandidate = (event) => {
              if (event.candidate) {
                socket.emit("videoCallRequest",{ type: 'candidate', candidate: event.candidate ,target:msg.begin, begin:authUser._id});
                console.log('Sent local ICE candidate');
              }
            };

            pcRef.current.ontrack = (event) => {
              // Gắn stream remote
              console.log('Remote track received');
              remoteVideo.current.srcObject = event.streams[0];
            };

            pcRef.current.onconnectionstatechange = () => {
              console.log('Connection state: ' + pcRef.current.connectionState);
            };
          }
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          // Nếu chưa có localStreamRef.current, lấy
          if (!localStreamRef.current) {
            try {
              stopAllStreams();
              localStreamRef.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
              localVideo.current.srcObject = localStreamRef.current;
              localStreamRef.current.getTracks().forEach(t => pcRef.current.addTrack(t, localStreamRef.current));
            } catch (err) {
              console.error('getUserMedia error', err);
              return;
            }
          }
          const answer = await pcRef.current.createAnswer();
          await pcRef.current.setLocalDescription(answer);
          socket.emit("videoCallRequest",{ type: 'answer', sdp: pcRef.current.localDescription ,target:msg.begin, begin:authUser._id});
        } else if (msg.type === 'answer') {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(msg.sdp));
        } else if (msg.type === 'candidate') {
          // Thêm ICE candidate
          if (msg.candidate) {
            try {
              await pcRef.current.addIceCandidate(new RTCIceCandidate(msg.candidate));
              console.log('Added remote ICE candidate');
              setCallSuccess(true);
            } catch (e) {
              console.warn('addIceCandidate error (may be ok):', e);
            }
          }
        } else if (msg.type === 'hangup') {
          console.log('Remote hung up');
          socket.off("accepted");
          socket.off("videoCallResponse");
          if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop());
            localStreamRef.current = null;
          }

          // 2. Stop video element stream
          if (localVideo.current?.srcObject) {
            localVideo.current.srcObject.getTracks().forEach(t => t.stop());
            localVideo.current.srcObject = null;
          }

          if (remoteVideo.current?.srcObject) {
            remoteVideo.current.srcObject.getTracks().forEach(t => t.stop());
            remoteVideo.current.srcObject = null;
          }

          // 3. Stop tracks inside PeerConnection
          if (pcRef.current) {
            pcRef.current.getSenders().forEach(s => s.track?.stop());
            pcRef.current.getReceivers().forEach(r => r.track?.stop());
            pcRef.current.close();
            pcRef.current = null;
          }
          start=false;
          setCallSuccess(false);
          setCall(false);
        }
      } catch (err) {
        console.error(err);
      }
    })
  }

  const catchCallAccepted=()=>{
    if(start) return;
    socket.on("call-accepted",(data)=>{
        console.log("call-accepted");
        startCallVideo();
    });
    start=true;
  }
  // const catchCallRejected=()=>{
  //   socket.on("call-rejected",(data)=>{
  //       toast.error("Người nhận từ chối cuộc gọi!");
  //       setCall(false);
  //   });
  // }

  const hangUp=()=>{
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }

    // 2. Stop video element stream
    if (localVideo.current?.srcObject) {
      localVideo.current.srcObject.getTracks().forEach(t => t.stop());
      localVideo.current.srcObject = null;
    }

    if (remoteVideo.current?.srcObject) {
      remoteVideo.current.srcObject.getTracks().forEach(t => t.stop());
      remoteVideo.current.srcObject = null;
    }

    // 3. Stop tracks inside PeerConnection
    if (pcRef.current) {
      pcRef.current.getSenders().forEach(s => s.track?.stop());
      pcRef.current.getReceivers().forEach(r => r.track?.stop());
      pcRef.current.close();
      pcRef.current = null;
    }

    // 4. Gửi tín hiệu cho bên kia
    socket.emit("videoCallRequest", {
      type: "hangup",
      target: chatOneSelected.userAnother._id,
      begin: authUser._id,
    });
    socket.emit("cancelCall",{
      target: chatOneSelected.userAnother._id,
      begin: authUser._id,
    })
    socket.off("accepted");
    socket.off("videoCallResponse");
    start=false;
    setCallSuccess(false);
    setCall(false);
  }

  useEffect(() => {
    const onCallRejected = () => {
      toast.error("Người nhận từ chối cuộc gọi!");
      setCall(false);
    };
    
    socket.on("call-rejected", onCallRejected);

    return () => {
      socket.off("call-rejected", onCallRejected);
    };
  }, []);
  useEffect(()=>{
    catchCallAccepted();
    subscribeToVideoCall();
  },[])
  return (
    <div className="absolute z-11 h-full w-full bg-gray-900/70 flex justify-center items-center">
           <video 
            ref={remoteVideo} 
            autoPlay 
            playsInline 
            muted
            className="w-[360px] h-10/12 bg-gray-700 object-cover fixed rounded-lg">
          </video>
       <div className="w-[360px] h-10/12  rounded-lg flex flex-col p-6">
           <video 
            ref={localVideo}
            autoPlay 
            playsInline 
            className="w-[120px] h-[180px] bg-gray-700 object-cover fixed rounded-lg">
          </video>
            {/* <h2 className="text-center text-amber-50 font-semibold">Phone call - WormChat</h2> */}
            {
              !callSuccess?(
              <div className="flex-1 flex items-center justify-center flex-col gap-2 z-12">
                  <img src={chatOneSelected.userAnother.avatar || Da} alt="pic" className="size-35 rounded-full animate-pulse shadow-xl/20" />
                  <span className="loading loading-dots loading-lg text-amber-50/70"></span>
                  
                  {
                    !anotherUserAccepted?(<h3 className="text-amber-50 text-gray-400">Đang gọi đến {chatOneSelected.userAnother.fullName}</h3>)
                    :(<h3 className="text-amber-50 text-gray-400">Đang kết nối với {chatOneSelected.userAnother.fullName}</h3>)
                  }
              </div>
              ):""
            }
              <div className={`flex justify-center gap-6 pt-20 z-12 ${anotherUserAccepted?" pt-120":''}`}>
                  <button onClick={()=>toggleVideo()} className="btn btn-circle">
                     {isVideoOff?<VideoOff className="size-6"/>:<Video className="size-6"/>} 
                  </button>
                  <button onClick={()=>hangUp()} className="btn btn-circle bg-red-500 border-none">
                      <PhoneOff  className="size-6 text-gray-100"/>
                  </button>
                  <button onClick={()=>toggleMute()} className="btn btn-circle">
                      {isMuted?<MicOff className="size-6"/>:<Mic className="size-6"/>}
                  </button>
              </div>
            
       </div>
    </div>
  )
}

export default CallPhone