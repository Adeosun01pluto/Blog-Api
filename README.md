# Blog API

A RESTful API built with Node.js, Express, and MongoDB that allows users to create, read, update, and delete blog posts. This API includes a custom token-based system for post creation and a foundation for a payment gateway.

## Features ✨

* **User Authentication**: Secure user registration and login using JWTs.
* **Blog Management**: Create, view, update, and delete blog posts (CRUD).
* **Token-Gated Posts**: Users receive 20 tokens upon registration, and each blog post created costs one token.
* **Profile Management**: Routes to view and edit a user's profile, and delete their account.
* **Payment Gateway Integration**: A backend route is set up to handle Stripe payments for purchasing more tokens.
* **Middleware for Security**: Protected routes ensure only authenticated users can access certain functionalities.

## How It Works 💻

### Architecture
The API is built using a standard **Model-View-Controller (MVC)**-like structure.
* **Models**: The `User` and `Blog` models define the schema for our data using Mongoose.
* **Routes**: The API endpoints are organized into separate files (`userRoutes.js`, `blogRoutes.js`, `paymentRoutes.js`) for clear and manageable code.
* **Middleware**: Custom middleware is used to handle authentication (`authMiddleware.js`) and secure private routes.

### Token-Based System
When a new user registers, a `tokens` field is automatically added to their account with a default value of **20**. The `POST /api/blogs` route is protected and, upon a successful request, it checks if the user has a positive token balance. If they do, the blog post is created and the token count is decremented by one. If they have zero tokens, the request is denied.

### Payment Gateway
The `POST /api/payments/purchase-tokens` route is set up to handle payments. It expects a Stripe-generated token and an amount from a client-side application. The server never handles sensitive credit card information; instead, it uses the secure token to process the payment via the Stripe SDK. If the payment is successful, the user's token balance is increased.

## Getting Started 🚀

### Prerequisites
* Node.js installed on your machine.
* A MongoDB Atlas account.
* A Stripe account (for testing the payment route).

### Installation
1.  Clone this repository:
    ```bash
    git clone [https://github.com/your-username/blog-api.git](https://github.com/your-username/blog-api.git)
    cd blog-api
    ```
2.  Install the dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file in the root directory and add your environment variables:
    ```env
    MONGO_URI='mongodb+srv://<username>:<password>@cluster.mongodb.net/blog-api?retryWrites=true&w=majority'
    JWT_SECRET='a_very_secret_key'
    STRIPE_SECRET_KEY='sk_test_****************************************'
    ```
4.  Start the server:
    ```bash
    npm start
    ```

The API will now be running on `http://localhost:5000`. You can test the endpoints using a tool like [Postman](https://www.postman.com/).