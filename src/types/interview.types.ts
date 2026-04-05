export interface FormInput {
    yoe: string;
    stack: string;
    description: string;
    role: string;
}

export interface UserAnswerInput extends FormInput {
    answers: string;
    questionsAsked: string;
}

export interface InterviewQuestion {
    question: string;
    answer: string;
}

export interface LLMResponse {
    choices: Array<{
        message?: {
            content?: string;
        };
    }>;
}

export interface ScoreData {
    score: number;
    feedback: string;
    breakdown: {
        accuracy: number;
        depth: number;
        relevance: number;
        experienceAlignment: number;
    };
}