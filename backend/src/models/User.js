const mongoose=require("mongoose");

const userSchema=new mongoose.Schema(
    {
        fullName:{
            type:String,
            require:true,
        },
        email:{
            type:String,
            require:true,
            unique:true,
        },
        password:{
            type:String,
            require:true,
            minlegth:8,
        },
        avatar:{
            type: String,
            default:"",
        },
        bgImage:{
            type: String,
            default:"",
        },
        birthday:{
            type:Date
        },
        // 0 laf admin 1 laf user
        role:{
            type: Number,
            default:1
        },
        isBlock:{
            type: Boolean,
            default: false
        }
    },
    {
        timestamps:true
    }
)

module.exports=mongoose.model("User",userSchema);