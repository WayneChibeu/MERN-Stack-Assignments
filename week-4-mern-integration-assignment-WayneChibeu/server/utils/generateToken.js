// Utility function to generate a JSON Web Token (JWT).

import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config(); // Load environment variables

const generateToken = (id) => {
    // Sign the JWT with the user ID, a secret key from environment variables,
    // and an expiration time.
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '1h', // Token expires in 1 hour
    });
};

export default generateToken;