// models/User.js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    tokens: { // This is our new field for tracking tokens
        type: Number,
        default: 20,
    },
}, {
    timestamps: true,
});

const User = mongoose.model('User', userSchema);
export default User;