import { MessageSquare } from "lucide-react";
import LOGO from "../assets/images/logo.png";
const NoChatSelected = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-2 flex-1">
        <h1 className="text-xl font-bold text-gray-600">Chào mừng đến với</h1>
        <div className="size-50 flex items-center justify-center">
            <img src={LOGO} alt="" />
        </div>
        <p className="text-gray-800/50">Hãy bắt đầu những cuộc trò chuyện vui nhộn và thú vị!</p>
    </div>
  )
}

export default NoChatSelected;