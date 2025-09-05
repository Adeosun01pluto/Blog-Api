import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Blog from '../models/Blog.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// user registration
router.post("/register", async (req, res) =>{
    const { username, email, password } = req.body;

    try {
        // check if the user already exists
        const userExists = await User.findOne({ email });
        if(userExists){
            return res.status(400).json({ message: "User already exists" });
        }
        // Hash the password 
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password,salt);
        // Create a new user
        const user = await User.create({
            username,
            email,
            password: hashedPassword,
        })
        // Generate a JWT token
        const token = jwt.sign({}, process.env.JWT_SECRET, {expiresIn: '1h'});

        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            token,
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Server error" });
    }
})


// Authentication (login)
router.post("/login", async (req, res) =>{
    const { email, password } = req.body;

    try {
        // FInd the user by email
        const user = await User.findOne({ email });
        if(user && (await bcrypt.compare(password, user.password))){
            // Generate a JWT token
            const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: '1h'});
            // Respond with user data and token
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                tokens: user.tokens,
                token,
            });
        }else {
            res.status(401).json({ message: "Invalid email or password" });
        }

    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Server error" });
    }
})

// Get user profile
router.get('/profile', protect, async (req, res) => {
    // The protect middleware already attaches the user to req.user
    // We can directly access their information
    res.json(req.user);
});

// Edit user profile
router.put('/edit-profile', protect, async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        user.username = req.body.username || user.username;
        user.email = req.body.email || user.email;

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            tokens: updatedUser.tokens,
            message: 'Profile updated successfully'
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
});

// delete user account
router.delete('/delete-account', protect, async (req, res) => {
    try {
        const userId = req.user._id;

        // Find and delete all blogs by the user
        await Blog.deleteMany({ author: userId });

        // Find and delete the user account
        const deletedUser = await User.findByIdAndDelete(userId);

        if (!deletedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ message: 'Account and all associated blogs successfully deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
