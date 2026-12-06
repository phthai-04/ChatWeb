import { ArrowDownToLine, RotateCcw, X, ZoomIn, ZoomOutIcon } from "lucide-react"
import { useState } from "react"

const ReviewImage = ({imageUrl,setImageUrl}) => {
    const [scaleNumber,setScaleNumber]=useState(50);
    const [rotate,setRotate]=useState(0);
    const rotaeImage=()=>{
        setRotate(rotate+90);
    }
    const increaseScale=()=>{
        if(scaleNumber<=25){
            setScaleNumber(scaleNumber+35);
            return;
        }
        setScaleNumber(scaleNumber+25);
    }
    const decreaseScale=()=>{
        if(scaleNumber <=10){
            return;
        }
        if(scaleNumber<=25){
            setScaleNumber(scaleNumber-10);
            return;
        }
        setScaleNumber(scaleNumber-25);
    }
  return (
     <div className="z-100 absolute p-2 w-full h-full bg-black/60">
        <div className="relative w-full h-full flex justify-center items-center overflow-clip">
            <div className="absolute z-101 right-0 top-0">
                <button onClick={()=>setImageUrl(null)} className="mb-1 cursor-pointer size-10 rounded-full bg-black/50 text-gray-400 hover:text-gray-200 flex items-center justify-center"><X size={20}/></button>
                <button className="mb-1 cursor-pointer size-10 rounded-full bg-black/50 text-gray-400 hover:text-gray-200 flex items-center justify-center"><ArrowDownToLine size={20}/></button>
                <button onClick={()=>increaseScale()} className="mb-1 cursor-pointer size-10 rounded-full bg-black/50 text-gray-400 hover:text-gray-200 flex items-center justify-center"><ZoomIn size={20}/></button>
                <button onClick={()=>decreaseScale()} className="mb-1 cursor-pointer size-10 rounded-full bg-black/50 text-gray-400 hover:text-gray-200 flex items-center justify-center"><ZoomOutIcon size={20}/></button>
                <button onClick={()=>rotaeImage()} className="mb-1 cursor-pointer size-10 rounded-full bg-black/50 text-gray-400 hover:text-gray-200 flex items-center justify-center"><RotateCcw size={20}/></button>
            </div>
            <img style={{ transform: `scale(${scaleNumber / 100}) rotate(${rotate}deg)`, transition: "transform 0.3s" }} src={imageUrl} alt="" />
        </div>
    </div>
  )
}

export default ReviewImage