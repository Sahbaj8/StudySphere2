import express from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import {fileURLToPath} from 'node:url';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import studyRoutes from './routes/studyRoutes.js';
dotenv.config({path:fileURLToPath(new URL('./.env',import.meta.url))});
if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32||process.env.JWT_SECRET==='replace-with-generated-secret')throw new Error('Run npm run setup to configure JWT_SECRET first.');
const app=express();
app.disable('x-powered-by');
app.use(express.json({limit:'20kb'}));
app.use(cookieParser());
app.use('/api',(req,res,next)=>{
 res.set('Cache-Control','no-store');
 if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.headers.origin){
   const allowed=[process.env.CLIENT_ORIGIN||'http://127.0.0.1:5173',`http://localhost:${process.env.PORT||5000}`,`http://127.0.0.1:${process.env.PORT||5000}`];
   if(process.env.NODE_ENV!=='production')allowed.push('http://localhost:5173');
   if(!allowed.includes(req.headers.origin))return res.status(403).json({message:'Origin not allowed.'});
 }
 next();
});
app.use('/api/auth',authRoutes);
app.use('/api/study',studyRoutes);
app.use('/api',(req,res)=>res.status(404).json({message:'API route not found.'}));
const clientDist=fileURLToPath(new URL('../client/dist/',import.meta.url));
app.use(express.static(clientDist));
app.get('/{*path}',(req,res)=>res.sendFile(clientDist+'index.html'));
app.use((err,req,res,next)=>{console.error(err.message);res.status(err.status===400?400:500).json({message:err.status===400?'Invalid JSON request.':'Something went wrong.'});});
try{
 await connectDB();
 app.listen(Number(process.env.PORT||5000),'127.0.0.1',()=>console.log('API running at http://127.0.0.1:'+(process.env.PORT||5000)));
}catch(e){console.error('Startup failed:',e.message);process.exit(1);}
