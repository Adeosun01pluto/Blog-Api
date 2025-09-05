import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import userRoutes from './routes/userRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
// import paymentRoutes from './routes/paymentRoutes.js'; // Import the new route

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error connecting to the database: ${error.message}`);
        process.exit(1);
    }
}

connectDB();

// Middleware to parse JSON requests
app.use(express.json());

// Use our new routes for the API
app.use('/api/users', userRoutes);
app.use('/api/blogs', blogRoutes);
// app.use('/api/payments', paymentRoutes);



// Basic Route 
app.get("/", (req, res) => {
    res.send("BLOG API is running...");
})

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});