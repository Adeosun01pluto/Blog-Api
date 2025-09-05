// routes/blogRoutes.js
import express from 'express';
import Blog from '../models/Blog.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Create a new blog post
router.post("/", protect, async (req, res) => {
    const { title, content, isPublished } = req.body;
    const authorId = req.user._id;

    try {
        // Find the user to check tokens count
        const user = await req.user;
        if(user.tokens <= 0) {
            return res.status(403).json({ message: 'Insufficient tokens to create a blog post' });
        }
        // Create the blog post
        const newBlog = new Blog({
            title, content, author: authorId, isPublished
        });
         // Decrement the user's token count by 1 and save
        user.tokens -= 1;
        await user.save();

        const savedBlog = await newBlog.save();
        res.status(201).json(savedBlog);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
})

// Get all blog posts
router.get('/', async (req, res) => {
    try {
        const blogs = await Blog.find({ isPublished: true })
            .sort({ createdAt: -1 })
            .populate('author', 'username'); // This populates the 'author' field with the username
        res.status(200).json(blogs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});


// get a single blog post by ID
router.get('/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id).populate('author', 'username');

        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        res.status(200).json(blog);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update a blog post by ID
router.put('/:id', protect, async (req, res) => {
    const { title, content, isPublished } = req.body;
    const blogId = req.params.id;

    try {
        let blog = await Blog.findById(blogId);

        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        // Check if the logged-in user is the author of the blog
        if (blog.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'User not authorized to update this blog' });
        }

        // Update the blog fields
        blog.title = title || blog.title;
        blog.content = content || blog.content;
        blog.isPublished = isPublished !== undefined ? isPublished : blog.isPublished;

        const updatedBlog = await blog.save();

        res.status(200).json(updatedBlog);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete a blog post by ID
router.delete('/:id', protect, async (req, res) => {
    const blogId = req.params.id;

    try {
        const blog = await Blog.findById(blogId);

        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        // Check if the logged-in user is the author of the blog
        if (blog.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'User not authorized to delete this blog' });
        }

        await Blog.findByIdAndDelete(blogId);

        res.status(200).json({ message: 'Blog post removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
