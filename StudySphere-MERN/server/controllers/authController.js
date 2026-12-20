import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import {cookieName,cookieOptions} from '../middleware/auth.js';
const publicUser=u=>({id:u.id,name:u.name,email:u.email});
const emailOK=e=>typeof e==='string'&&e.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
function sendSession(res,user,status=200){
 const token=jwt.sign({},process.env.JWT_SECRET,{algorithm:'HS256',subject:user.id,issuer:'studysphere',expiresIn:'1d'});
 res.cookie(cookieName,token,{...cookieOptions(),maxAge:86400000});
 res.status(status).json({user:publicUser(user)});
}
export async function signup(req,res){
 const {name,email,password}=req.body??{};
 if(typeof name!=='string'||name.trim().length<2||name.trim().length>80||!emailOK(email)||typeof password!=='string'||password.length<8||Buffer.byteLength(password,'utf8')>72) return res.status(400).json({message:'Enter a valid name, email and password (8+ characters, max 72 bytes).'});
 const normalized=email.trim().toLowerCase();
 if(await User.exists({email:normalized})) return res.status(409).json({message:'An account with this email already exists.'});
 try{
   const user=await User.create({name:name.trim(),email:normalized,password:await bcrypt.hash(password,12)});
   sendSession(res,user,201);
 }catch(e){if(e.code===11000)return res.status(409).json({message:'An account with this email already exists.'});throw e;}
}
export async function login(req,res){
 const {email,password}=req.body??{};
 if(!emailOK(email)||typeof password!=='string'||Buffer.byteLength(password,'utf8')>72) return res.status(400).json({message:'Enter valid credentials.'});
 const user=await User.findOne({email:email.trim().toLowerCase()}).select('+password');
 if(!user||!(await bcrypt.compare(password,user.password)))return res.status(401).json({message:'Invalid email or password.'});
 sendSession(res,user);
}
export async function me(req,res){
 const user=await User.findById(req.userId);
 if(!user)return res.status(401).json({message:'Please log in again.'});
 res.json({user:publicUser(user)});
}
export function logout(req,res){res.clearCookie(cookieName,cookieOptions());res.json({message:'Logged out.'});}
