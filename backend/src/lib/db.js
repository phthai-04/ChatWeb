const mongoose=require("mongoose");

const connectDB=async ()=>{
    try {
        const conn=await mongoose.connect("mongodb+srv://phamhuuthai101104_db_user:n9FiBcweDdEwQGYO@doanfour1.1rrjnzf.mongodb.net/?retryWrites=true&w=majority&appName=doanfour1")
        console.log("MongoDB connected",conn.connection.host);
    } catch (error) {
        console.log("MongoDB error",error);
    }
}
module.exports=connectDB;