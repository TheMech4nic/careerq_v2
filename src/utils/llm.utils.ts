import { OpenRouter } from '@openrouter/sdk';
import { APP_CONFIG, getLLMModelConfig } from "../config/constants";
import { FormInput, UserAnswerInput, InterviewQuestion } from "../types";

/**
 * Call the LLM API with a prompt and return the response
 * 
 * @param prompt The prompt to send to the LLM
 * @returns LLM response object
 * @throws Error if the LLM API call fails
 */
export const callLLMResponse = async (prompt: string) => {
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
 * 
 * @param text The raw text response from LLM
 * @returns Array of question-answer objects
 * 
 * @example
 * ```typescript
 * const text = "1. What is TypeScript?\n2. How does it differ from JavaScript?";
 * const questions = extractQuestionsFromText(text);
 * // returns: [{ question: "What is TypeScript?", answer: "Please provide your answer" }, ...]
 * ```
 */
export const extractQuestionsFromText = (text: string): Array<{question: string, answer: string}> => {
    const questions: Array<{question: string, answer: string}> = [];
    
    // Try to split by common question patterns
    const lines = text.split('\n');
    let currentQuestion = '';
    
    for (const line of lines) {
        const trimmedLine = line.trim();
        
        // Skip empty lines
        if (!trimmedLine) continue;
        
        // Check if line starts with question indicators
        if (/^\d+\.|^\*|^\-|^\?/.test(trimmedLine) || 
            trimmedLine.endsWith('?') ||
            /^What|^How|^Why|^When|^Where|^Who|^Which|^Explain|^Describe/i.test(trimmedLine)) {
            
            // If we have a current question, save it
            if (currentQuestion) {
                questions.push({
                    question: currentQuestion.trim(),
                    answer: "Please provide your answer"
                });
            }
            currentQuestion = trimmedLine;
        } else if (currentQuestion) {
            // Append to current question
            currentQuestion += ' ' + trimmedLine;
        }
    }
    
    // Add the last question if exists
    if (currentQuestion) {
        questions.push({
            question: currentQuestion.trim(),
            answer: "Please provide your answer"
        });
    }
    
    return questions;
}

/**
 * Create a prompt for generating interview questions
 * 
 * @param formInput Interview form data
 * @returns Formatted prompt string for LLM
 * 
 * @example
 * ```typescript
 * const prompt = createPrompt({
 *   role: "Frontend Developer",
 *   stack: "React, TypeScript",
 *   yoe: "3",
 *   description: "Building modern web applications"
 * });
 * ```
 */
export const createPrompt = (formInput: FormInput) => {
    return `
You are an expert technical interviewer.

Generate ${APP_CONFIG.INTERVIEW_QUESTION_COUNT} interview questions based on the following details:

- Job Role: ${formInput.role}
- Tech Stack: ${formInput.stack}
- Years of Experience: ${formInput.yoe}

Instructions:
- Return ONLY valid JSON (no explanation, no extra text)
- Format must strictly follow this schema:

{
  "questions": [
    {
      "question": "string",
      "answer": "string"
    }
  ]
}
`;
};

/**
 * Create a prompt for scoring interview answers
 * 
 * @param formInput Interview data with answers
 * @returns Formatted prompt string for LLM scoring
 * 
 * @example
 * ```typescript
 * const prompt = createPromptforScore({
 *   role: "Frontend Developer",
 *   stack: "React, TypeScript",
 *   yoe: "3",
 *   description: "Building modern web applications",
 *   answers: "I have 3 years experience with React...",
 *   questionsAsked: "What is your experience with React?"
 * });
 * ```
 */
export const createPromptforScore = (formInput: UserAnswerInput) => {
    return `
You are an expert technical interviewer evaluator.

Evaluate the candidate's answers for the following interview and calculate a score based on accuracy, depth, and relevance.

Job Details:
- Role: ${formInput.role}
- Tech Stack: ${formInput.stack}
- Years of Experience: ${formInput.yoe}
- Job Description: ${formInput.description}

Questions and Answers:
${formInput.questionsAsked}

Candidate's Answers:
${formInput.answers}

Evaluation Criteria:
1. Accuracy: How correct and technically sound are the answers?
2. Depth: How detailed and comprehensive are the responses?
3. Relevance: How well do the answers address the specific questions?
4. Experience Alignment: Do answers reflect the expected experience level?

Scoring:
- Return a score between 0-100 (0 = poor, 100 = excellent)
- Provide a brief justification for the score

Return ONLY valid JSON in this format:
{
  "score": number,
  "feedback": "string",
  "breakdown": {
    "accuracy": number,
    "depth": number,
    "relevance": number,
    "experienceAlignment": number
  }
}
`;
};