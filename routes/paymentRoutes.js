// routes/paymentRoutes.js
import express from 'express';
import Stripe from 'stripe';
import protect from '../middleware/authMiddleware.js';
import User from '../models/User.js';

// Initialize Stripe with your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const router = express.Router();

// @desc    Purchase additional tokens
// @route   POST /api/payments/purchase-tokens
// @access  Private
router.post('/purchase-tokens', protect, async (req, res) => {
    const { token, amount } = req.body;
    const userId = req.user._id;
    const tokensToAdd = amount / 100; // Assuming 1 token costs 1 cent

    if (tokensToAdd < 1) {
        return res.status(400).json({ message: 'Purchase amount must be at least $1.00' });
    }

    try {
        // Create a charge using the Stripe token
        const charge = await stripe.charges.create({
            amount, // amount is in cents
            currency: 'usd',
            source: token,
            description: `Purchase of ${tokensToAdd} tokens`,
        });

        if (charge.status === 'succeeded') {
            // Find the user and add the tokens
            const user = await User.findById(userId);
            user.tokens += tokensToAdd;
            await user.save();

            res.status(200).json({
                message: 'Tokens purchased successfully!',
                tokens: user.tokens,
            });
        } else {
            res.status(400).json({ message: 'Payment failed' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Payment processing error' });
    }
});

export default router;