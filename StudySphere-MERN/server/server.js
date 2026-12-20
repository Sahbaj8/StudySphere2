import express from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import studyRoutes from './routes/studyRoutes.js';

// Environment variables
dotenv.config({
    path: fileURLToPath(new URL('./.env', import.meta.url))
});

// JWT secret validation
if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32 ||
    process.env.JWT_SECRET === 'replace-with-generated-secret'
) {
    throw new Error('Run npm run setup to configure JWT_SECRET first.');
}

const app = express();

const PORT = process.env.PORT || 5000;

// Trust Render's reverse proxy in production
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.disable('x-powered-by');

// Middleware
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

// API origin validation
app.use('/api', (req, res, next) => {

    res.set('Cache-Control', 'no-store');

    if (
        !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
        req.headers.origin
    ) {
        const allowed = [
            process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5173',
            `http://localhost:${PORT}`,
            `http://127.0.0.1:${PORT}`
        ];

        if (process.env.NODE_ENV !== 'production') {
            allowed.push('http://localhost:5173');
        }

        if (!allowed.includes(req.headers.origin)) {
            return res.status(403).json({
                message: 'Origin not allowed.'
            });
        }
    }

    next();
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/study', studyRoutes);

// Invalid API routes
app.use('/api', (req, res) => {
    res.status(404).json({
        message: 'API route not found.'
    });
});

// Serve React frontend
const clientDist = fileURLToPath(
    new URL('../client/dist/', import.meta.url)
);

app.use(express.static(clientDist));

// React Router support
app.get('/{*path}', (req, res) => {
    res.sendFile(clientDist + 'index.html');
});

// Error handling middleware
app.use((err, req, res, next) => {

    console.error(err.message);

    res.status(err.status === 400 ? 400 : 500).json({
        message: err.status === 400
            ? 'Invalid JSON request.'
            : 'Something went wrong.'
    });

});

// MongoDB connection and server start
try {

    await connectDB();

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on port ${PORT}`);
    });

} catch (e) {

    console.error('Startup failed:', e.message);
    process.exit(1);

}