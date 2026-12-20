import mongoose from 'mongoose';
export default async function connectDB(){
 if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing in server/.env');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:8000});
 console.log('MongoDB connected');
}
