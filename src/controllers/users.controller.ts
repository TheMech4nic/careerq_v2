import { Request, Response } from "express";
import User from "../models/User";
import { generateToken } from "../middleware/auth";
import { createUserSchema, loginUserSchema } from "../validations/user.validation";

export const createUser = async (req: Request, res: Response) => {
    try {
        // Validate input using Zod
        const validation = createUserSchema.safeParse(req.body);
        
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: validation.error.issues.map(err => ({ 
                    field: err.path[0], 
                    message: err.message 
                }))
            });
        }

        const { name, email, password } = validation.data;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists with this email",
            });
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        const userResponse = {
            _id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
        };


        return res.status(201).json({
            success: true,
            message: "User created successfully",
            data: userResponse,
        });



    } catch (err: unknown) {
        console.error("Create User Error:", err);
        let errorMessage = "Internal Server Error";
        
        if (err instanceof Error) {
            if ((err as any).code === 11000) {
                errorMessage = "Duplicate key error - email already exists";
            } else if (err.name === "ValidationError") {
                errorMessage = "Validation error: " + Object.values((err as any).errors).map((e: any) => e.message).join(", ");
            }
        }

        return res.status(500).json({
            success: false,
            message: errorMessage,
            error: process.env.NODE_ENV === "development" && err instanceof Error ? err.message : undefined
        });
    }
}

export const loginUser = async (req: Request, res: Response) => {
    try {
        // Validate input using Zod
        const validation = loginUserSchema.safeParse(req.body);
        
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: validation.error.issues.map(err => ({ 
                    field: err.path[0], 
                    message: err.message 
                }))
            });
        }

        const { email, password } = validation.data;

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });
        };

        // Compare passwords
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });
        };

        const token = generateToken(user._id.toString(), user.email)

        const userResponse = {
            _id: user._id,
            name: user.name,
            email: user.email,
            currentRole: user.currentRole,
            experience: user.experience,
            preferredTechStack: user.preferredTechStack,
            totalInterviews: user.totalInterviews,
            averageScore: user.averageScore,
            lastInterviewAt: user.lastInterviewAt,
            isActive: user.isActive,
            token
        };


        return res.status(201).json({
            success: true,
            message: "User logged in successfully",
            data: userResponse,
        });



    } catch (err: any) {
        console.error("Login User Error:", err);
        let errorMessage = "Internal Server Error";
        
        if (err instanceof Error) {
            if (err.name === "JsonWebTokenError") {
                errorMessage = "Invalid authentication token";
            } else if (err.name === "TokenExpiredError") {
                errorMessage = "Authentication token expired";
            }
        }

        return res.status(500).json({
            success: false,
            message: errorMessage,
            error: process.env.NODE_ENV === "development" && err instanceof Error ? err.message : undefined
        });
    }
}