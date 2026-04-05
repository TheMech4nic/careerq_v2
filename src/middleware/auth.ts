import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from 'express';
import User from "../models/User";
import { APP_CONFIG } from "../config/constants";

export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
    };
}

const JWT_SECRET = APP_CONFIG.JWT_SECRET || "";
const JWT_EXPIRES_IN = APP_CONFIG.JWT_EXPIRES_IN;

export const generateToken = (userId: string, email: string) => {

    if (!JWT_SECRET) {
        throw new Error("JWT_SECRET missing");
    }

    return jwt.sign(
        { userId, email },
        JWT_SECRET as string,
        { expiresIn: "1d" }
    );
};

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        // Get token from header
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No authentication token provided'
            });
        }


        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);

        if (
            typeof decoded !== "object" ||
            !decoded ||
            !("userId" in decoded) ||
            !("email" in decoded)
        ) {
            throw new Error("Invalid token payload");
        }

        const { userId, email } = decoded as { userId: string; email: string };

        // Check if user exists and is active
        const user = await User.findById(decoded.userId);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'User account is inactive'
            });
        }

        // Attach user to request
        req.body.userid = user._id.toString();
        next();

    } catch (err) {
        if (err instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }

        if (err instanceof jwt.TokenExpiredError) {
            return res.status(401).json({
                success: false,
                message: 'Token expired'
            });
        }

        console.error('Authentication error:', err);
        return res.status(500).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};