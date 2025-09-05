// models/Blog.js
import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    author: {
        // This is how we link this model to the User model
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    isPublished: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true, // This adds `createdAt` and `updatedAt` fields
});

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;