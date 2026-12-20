import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:80},
 email:{type:String,required:true,trim:true,lowercase:true,unique:true,index:true},
 password:{type:String,required:true,select:false},
 completedTopics:{type:[String],default:[]},
 completedSessions:{type:[String],default:[]}
},{timestamps:true});
export default mongoose.model('User',schema);
