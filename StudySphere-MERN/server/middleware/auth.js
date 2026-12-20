import jwt from 'jsonwebtoken';
export const cookieName='studysphere_session';
export const cookieOptions=()=>({httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/'});
export function requireAuth(req,res,next){
 try{
   const token=req.cookies[cookieName];
   if(!token) return res.status(401).json({message:'Please log in.'});
   const decoded=jwt.verify(token,process.env.JWT_SECRET,{algorithms:['HS256'],issuer:'studysphere'});
   if(typeof decoded.sub!=='string'|| !/^[a-f0-9]{24}$/i.test(decoded.sub)) throw Error('Invalid user');
   req.userId=decoded.sub;
   next();
 }catch{res.status(401).json({message:'Session expired. Please log in again.'});}
}
