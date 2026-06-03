import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API (Will connect later when routes need it, relying on .env)
const initGemini = () => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not defined in the environment variables.");
    }
    return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

export const generateQuestionsFromGemini = async (role, difficulty) => {
    const genAI = initGemini();
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Generate 10 technical interview questions for a ${difficulty} level ${role}.
Return the output strictly as a JSON array of objects, with each object having two properties:
"questionText" (the actual question) and "expectedHints" (a brief string outlining what a good answer should include).
Ensure the response contains ONLY the valid JSON array and no markdown formatting or other text.`;

    try {
        const result = await model.generateContent(prompt);
        const response = result.response;
        let text = response.text();
        
        // Clean up possible markdown code blocks if the model outputs them despite instructions
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        return JSON.parse(text);
    } catch (error) {
        console.error("Gemini API Error in generateQuestions:", error);
        throw new Error("Failed to generate questions using AI.");
    }
};

export const evaluateAnswerWithGemini = async (questionText, userAnswer) => {
    const genAI = initGemini();
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Evaluate the following answer to an interview question.
Question: "${questionText}"
User's Answer: "${userAnswer}"

Evaluate the answer and provide the following:
1. "score": A score out of 10 (number).
2. "strengths": A string describing the strengths of the answer.
3. "weaknesses": A string describing the weaknesses or missing parts.
4. "suggestions": A string suggesting how the user can improve their answer.

Return the output strictly as a valid JSON object with the keys: "score", "strengths", "weaknesses", "suggestions".
Do not include any markdown formatting like \`\`\`json.`;

    try {
        const result = await model.generateContent(prompt);
        const response = result.response;
        let text = response.text();
        
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        return JSON.parse(text);
    } catch (error) {
        console.error("Gemini API Error in evaluateAnswer:", error);
        throw new Error("Failed to evaluate answer using AI.");
    }
};

export const evaluateRealTimeAnswer = async (questionText, userAnswer) => {
    const genAI = initGemini();
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Evaluate this spoken answer from a live interview.
Question: "${questionText}"
User's Transcribed Answer: "${userAnswer}"

Evaluate the answer and provide the following:
1. "isCorrect": true if the answer is fundamentally correct or acceptable, false if it is wrong.
2. "score": A score out of 10 (number).
3. "strengths": A short string describing what was good.
4. "weaknesses": A short string describing what was missing or incorrect.
5. "suggestions": A short tip for improvement.

Return the output strictly as a valid JSON object with the keys: "isCorrect", "score", "strengths", "weaknesses", "suggestions". Do not include markdown formatting.`;

    try {
        const result = await model.generateContent(prompt);
        let text = result.response.text();
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(text);
    } catch (error) {
        console.error("Gemini API Error in evaluateRealTimeAnswer:", error);
        throw new Error("Failed to evaluate live answer using AI.");
    }
};
