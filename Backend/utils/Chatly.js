
import dotenv from "dotenv";
dotenv.config();

const chatlyResponse = async (message) => {
    try {
        const option = {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": process.env.CHATLY_API_KEY
            },
            body: JSON.stringify({
                contents: [
                    {
                        role: "user",
                        parts: [
                            {
                                text: message
                            }
                        ]
                    }
                ]
            })
        };

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            option
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error?.message || "Gemini API request failed"
            );
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!reply) {
            throw new Error("No response generated");
        }

        return reply;

    } catch (error) {
        console.error("Chatly AI Error:", error.message);
        throw error;
    }
};

export default chatlyResponse;
