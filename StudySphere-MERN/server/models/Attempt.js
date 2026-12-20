import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 score:{type:Number,required:true,min:0},
 total:{type:Number,required:true,min:1}
},{timestamps:true});
export default mongoose.model('Attempt',schema);
