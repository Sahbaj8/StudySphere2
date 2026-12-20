import User from '../models/User.js';
import Attempt from '../models/Attempt.js';
import {subjects,sessions,publicQuestions,grade,topicIds} from '../data/study.js';
export async function dashboard(req,res){
 const user=await User.findById(req.userId);
 if(!user)return res.status(401).json({message:'Please log in again.'});
 const attempts=await Attempt.find({user:req.userId}).sort({createdAt:-1}).limit(10).select('score total createdAt').lean();
 res.json({subjects,sessions,questions:publicQuestions(),completedTopics:user.completedTopics,completedSessions:user.completedSessions,attempts});
}
export async function updateProgress(req,res){
 const {type,id,completed}=req.body??{};
 const valid=type==='topic'?topicIds:type==='session'?sessions.map(s=>s.id):[];
 if(typeof completed!=='boolean'||!valid.includes(id))return res.status(400).json({message:'Invalid progress item.'});
 const field=type==='topic'?'completedTopics':'completedSessions';
 const user=await User.findByIdAndUpdate(req.userId,{[completed?'$addToSet':'$pull']:{[field]:id}},{new:true});
 if(!user)return res.status(401).json({message:'Please log in again.'});
 res.json({completedTopics:user.completedTopics,completedSessions:user.completedSessions});
}
export async function submitQuiz(req,res){
 let result;try{result=grade(req.body?.answers);}catch(e){return res.status(400).json({message:e.message});}
 if(!await User.exists({_id:req.userId}))return res.status(401).json({message:'Please log in again.'});
 const attempt=await Attempt.create({user:req.userId,score:result.score,total:result.total});
 res.status(201).json({...result,attempt:{_id:attempt.id,score:attempt.score,total:attempt.total,createdAt:attempt.createdAt}});
}
