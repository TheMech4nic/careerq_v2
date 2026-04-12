import { Request, Response } from "express";
import JobInformation from "../models/JobInformation";
import InterviewQuestions from "../models/InterviewQuestions";
import User from "../models/User";
import { addInterviewSchema, submitInterviewSchema } from "../validations/interview.validation";
import { paginate, getPaginationOptionsFromQuery } from "../utils/pagination";

import { FormInput, UserAnswerInput } from "../types";
import { APP_CONFIG, getLLMModelConfig } from "../config/constants";
import { createPrompt, createPromptforScore } from "../utils/llm.utils";

export const addInterview = async (req: Request, res: Response) => {
    try {
        // Validate input using Zod
        const validation = addInterviewSchema.safeParse(req.body);
        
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

        const { userid, yoe, stack, description, role } = validation.data;

        const prompt = createPrompt({ yoe, stack, description, role });

        const user = await User.findById(userid);

        if (!user) {
            return res.status(409).json({
                success: false,
                message: "user not exists",
            });
        }

        const saveQuestion = await JobInformation.create({
            userid,
            yoe,
            stack,
            description,
            role
        });

        const llmResponse = await callLLMResponse(prompt);

        // Robust LLM response validation
        if (!llmResponse || !llmResponse.choices || llmResponse.choices.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Invalid LLM response structure",
            });
        }

        const messageContent = llmResponse.choices[0].message?.content;
        if (typeof messageContent !== "string" || messageContent.trim() === "") {
            return res.status(500).json({
                success: false,
                message: "Empty or invalid LLM response content",
            });
        }

        let parsedData;
        const rawContent = messageContent.trim();
        
        // Save raw LLM response first
        await InterviewQuestions.create({
            userid,
            jobid: saveQuestion._id.toString(),
            questions: rawContent,
        });

        // Enhanced JSON parsing with error details
        try {
            parsedData = JSON.parse(rawContent);
            
            // Validate expected structure
            if (!parsedData.questions || !Array.isArray(parsedData.questions)) {
                return res.status(500).json({
                    success: false,
                    message: "LLM response missing expected 'questions' array",
                });
            }
            
        } catch (err: any) {
            console.error("JSON Parse Error:", {
                rawContent,
                error: err.message,
                stack: err.stack
            });
            
            // Attempt to extract questions from non-JSON response
            const fallbackQuestions = extractQuestionsFromText(rawContent);
            if (fallbackQuestions.length > 0) {
                parsedData = { questions: fallbackQuestions };
                console.warn("Using fallback question extraction from non-JSON LLM response");
            } else {
                return res.status(500).json({
                    success: false,
                    message: "Failed to parse LLM response and no fallback questions found",
                    errorDetails: process.env.NODE_ENV === "development" ? err.message : undefined
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: "Interview questions generated successfully",
            data: {
                userid,
                jobid : saveQuestion._id.toString(),
                role,
                yoe,
                stack,
                description,
                questions: parsedData.questions,
            },
        });

    } catch (err: unknown) {
        console.error("Add Interview Error:", err);
        let errorMessage = "Internal Server Error";
        
        if (err instanceof Error) {
            if (err.name === "ValidationError") {
                errorMessage = "Validation error: " + Object.values((err as any).errors).map((e: any) => e.message).join(", ");
            } else if (err.name === "CastError") {
                errorMessage = "Invalid ID format";
            }
        }

        return res.status(500).json({
            success: false,
            message: errorMessage,
            error: process.env.NODE_ENV === "development" && err instanceof Error ? err.message : undefined
        });
    }
};

// Get paginated list of interviews for a user
export const listInterviews = async (req: Request, res: Response) => {
    try {
        const userid = req.body.userid;
        
        if (!userid) {
            return res.status(400).json({
                success: false,
                message: "User ID is required",
            });
        }

        // Get pagination options from query parameters
        const paginationOptions = getPaginationOptionsFromQuery(req.query);
        
        // Paginate interview questions for the user
        const result = await paginate(
            InterviewQuestions,
            { userid },
            paginationOptions
        );

        // Populate job information for each interview
        const interviewsWithJobInfo = await Promise.all(
            result.data.map(async (interview) => {
                const jobInfo = await JobInformation.findById(interview.jobid);
                return {
                    ...interview,
                    jobInfo: jobInfo ? {
                        role: jobInfo.role,
                        stack: jobInfo.stack,
                        yoe: jobInfo.yoe,
                        description: jobInfo.description
                    } : null
                };
            })
        );

        return res.status(200).json({
            success: true,
            message: "Interviews retrieved successfully",
            data: interviewsWithJobInfo,
            pagination: result.pagination
        });

    } catch (err: any) {
        console.error("List Interviews Error:", err);
        let errorMessage = "Internal Server Error";
        
        if (err instanceof Error && err.name === "CastError") {
            errorMessage = "Invalid ID format";
        }

        return res.status(500).json({
            success: false,
            message: errorMessage,
            error: process.env.NODE_ENV === "development" && err instanceof Error ? err.message : undefined
        });
    }
}

export const submitInterview = async (req: Request, res: Response) => {
    try {
        // Validate input using Zod
        const validation = submitInterviewSchema.safeParse(req.body);
        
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

        const { userid, jobid, answers } = validation.data;

        const job = await JobInformation.findById(jobid);

        const questionsAsked = await InterviewQuestions.findOne({ jobid, userid });

        if (!job) {
            return res.status(409).json({
                success: false,
                message: "Job information not exists",
            });
        };

        if (!questionsAsked) {
            return res.status(409).json({
                success: false,
                message: "questions not exists",
            });
        };



        const prompt = createPromptforScore({ yoe: job.yoe, stack: job.stack, description: job.description, role: job.role, answers, questionsAsked: questionsAsked.questions });



        const llmResponse = await callLLMResponse(prompt);

        // Robust LLM response validation for scoring
        if (!llmResponse || !llmResponse.choices || llmResponse.choices.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Invalid LLM response structure for scoring",
            });
        }

        const messageContent = llmResponse.choices[0].message?.content;
        if (typeof messageContent !== "string" || messageContent.trim() === "") {
            return res.status(500).json({
                success: false,
                message: "Empty or invalid LLM response content for scoring",
            });
        }

        try {
            const parsedScoreData = JSON.parse(messageContent.trim());
            
            // Validate expected scoring structure
            if (typeof parsedScoreData.score !== "number" || 
                !parsedScoreData.feedback || 
                typeof parsedScoreData.feedback !== "string") {
                return res.status(500).json({
                    success: false,
                    message: "LLM response missing required scoring fields (score, feedback)",
                });
            }
            
            // Validate score range
            if (parsedScoreData.score < 0 || parsedScoreData.score > 100) {
                parsedScoreData.score = Math.max(0, Math.min(100, parsedScoreData.score));
                console.warn("Clamped LLM score to valid range:", parsedScoreData.score);
            }

            await InterviewQuestions.findByIdAndUpdate(questionsAsked._id, {
                score: parsedScoreData.score,
                lastInterviewAt: new Date()
            });

            const user = await User.findById(userid);

            if (!user) {
                return res.status(409).json({
                    success: false,
                    message: "user not exists",
                });
            }

            const newTotalInterviews = user.totalInterviews + 1;
            const newAverageScore = (
                (user.averageScore * user.totalInterviews) + parsedScoreData.score
            ) / newTotalInterviews;

            await User.findByIdAndUpdate(userid, {
                totalInterviews: newTotalInterviews,
                averageScore: newAverageScore,
                lastInterviewAt: new Date()
            });

            return res.status(200).json({
                success: true,
                message: "Interview is completed and score is generated",
                data: parsedScoreData,
            });

        } catch (err) {
            console.error("JSON Parse error : " + err);
            return res.status(500).json({
                success: false,
                message: "Invalid JSON returned from LLM",
            });
        }

    } catch (err: any) {
        console.error("Submit Interview Error:", err);
        let errorMessage = "Internal Server Error";
        
        if (err instanceof Error) {
            if (err.name === "ValidationError") {
                errorMessage = "Validation error: " + Object.values((err as any).errors).map((e: any) => e.message).join(", ");
            } else if (err.name === "CastError") {
                errorMessage = "Invalid ID format";
            }
        }

        return res.status(500).json({
            success: false,
            message: errorMessage,
            error: process.env.NODE_ENV === "development" && err instanceof Error ? err.message : undefined
        });
    }
};

const callLLMResponse = async (prompt: string) => {
    const { OpenRouter } = await import('@openrouter/sdk');
    
    const openRouter = new OpenRouter({
        apiKey: APP_CONFIG.OPENAI_API_KEY
    });

    const llmConfig = getLLMModelConfig();

    const response = await openRouter.chat.send({
        chatRequest: {
            model: llmConfig.model,
            messages: [
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            stream: false,
        }
    });

    return response;
}

/**
 * Fallback function to extract questions from non-JSON LLM responses
 * Attempts to parse questions from bullet points, numbers, or question marks
 */
const extractQuestionsFromText = (text: string): Array<{question: string, answer: string}> => {
    const questions: Array<{question: string, answer: string}> = [];
    
    const lines = text.split('\n');
    let currentQuestion = '';
    
    for (const line of lines) {
        const trimmedLine = line.trim();
        
        if (!trimmedLine) continue;
        
        if (
            /^\d+\.|^\*|^\-|^\?/.test(trimmedLine) || 
            trimmedLine.endsWith('?') ||
            /^What|^How|^Why|^When|^Where|^Who|^Which|^Explain|^Describe/i.test(trimmedLine)
        ) {
            if (currentQuestion) {
                questions.push({
                    question: currentQuestion.trim(),
                    answer: "Please provide your answer"
                });
            }
            currentQuestion = trimmedLine;
        } else if (currentQuestion) {
            currentQuestion += ' ' + trimmedLine;
        }
    }
    
    if (currentQuestion) {
        questions.push({
            question: currentQuestion.trim(),
            answer: "Please provide your answer"
        });
    }

    return questions;
};
    
