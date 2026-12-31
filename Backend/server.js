import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import dns from "node:dns";
import Thread from "./models/Thread.js";
import ChatRoutes from "./routes/Chat.js";
import UserRoutes from "./routes/Auth.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api",ChatRoutes);
app.use("/api/auth",UserRoutes);

const PORT = process.env.PORT || 8000;

app.get("/", (req, res) => {
    res.send("Welcome to Chatly Backend 💜");
});


app.post("/test",async (req,res)=>{
    try{
        const option={
            method:"POST",
            headers:{
                "Content-Type":"application/json",
                "x-goog-api-key": process.env.CHATLY_API_KEY
            },
            body: JSON.stringify({
                contents: [
                    {
                    role: "user",
                    parts: [
                        {
                        text: req.body.message
                        }
                    ]
                    }
                ]
            })
        }
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent`,option
        )
        const data = await response.json();

        console.log("Chatly Response:", data);

        if (!response.ok) {
            return res.status(response.status).json(data);
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!reply) {
            return res.status(500).json({
                error: "No response generated",
                details: data
            });
        }

        console.log(reply);

        res.json({
            success: true,
            reply: reply
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
})

app.listen(PORT, () => {
    console.log(`Chatly Server is running on port ${PORT}`);
    connectDB();
});

const connectDB=async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
    }
};
