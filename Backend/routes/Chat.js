import express from "express";
import Thread from "../models/Thread.js";
import chatlyResponse from "../utils/Chatly.js";
import authMiddleware from "../middleware/AuthMiddleware.js";

const router = express.Router();

router.post("/test",authMiddleware, async (req, res) => {
    try{
        const thread=new Thread({
            threadId:"fgh",
            title:"new thread3"
        })
        const response=await thread.save();
        res.send(response);



    } catch(error){
        console.log(error);
        res.status(500).json({
            message:"data is failed to save",
            error:error.message
        });
    }

})

router.get("/thread",authMiddleware,async (req,res)=>{
    try{
        const threads=await Thread.find({userId: req.user.id}).sort({ updatedAt: -1 });
        res.json(threads);
    }catch(err){
        console.log(err);
        res.status(500).json({error:"failed to fetch threads"});
    }
})

router.get("/thread/:threadId",authMiddleware,async (req,res)=>{
    const {threadId}=req.params;
    try{
        const thread=await Thread.findOne({threadId,userId: req.user.id});

        if(!thread){
            return res.status(404).json({error:"thread not found"});
        }
        res.json(thread.messages);
    }catch(err){
        console.log(err);
        res.status(500).json({error:"failed to fetch thread"});
    }
})

router.delete("/thread/:threadId",authMiddleware,async (req,res)=>{
    const {threadId}=req.params;
    try{
        const deletedThread=await Thread.findOneAndDelete({threadId,userId: req.user.id});
        if(!deletedThread){
            return res.status(404).json({error:"thread not found"});
        }
        res.json({success:"thread deleted successfully"});

    }catch(err){
        console.log(err);
        res.status(500).json({error:"failed to delete thread"});
    }
})
router.post("/chat",authMiddleware,async(req,res)=>{
    const {threadId,message}=req.body;
    if (!threadId || !message){
        return res.status(400).json({error:"required fields are missing"});
    }
    try{
        let thread=await Thread.findOne({threadId,userId: req.user.id});

        if(!thread){
            thread=new Thread({
                threadId,
                userId: req.user.id,
                title:message,
                messages:[{role:"user",content:message}]

            })
        }
        else{
            thread.messages.push({role:"user",content:message});

        }
        const assistantReply=await chatlyResponse(message);
        thread.messages.push({role:"assistant",content:assistantReply});
        thread.updatedAt=new Date();
        await thread.save();
        res.json({reply:assistantReply});
        
    } catch(err){
        console.log(err);
        res.status(500).json({error:"failed to process chat"});
    }
});
router.patch("/thread/:threadId/pin", authMiddleware, async (req, res) => {
    try {
        const { isPinned } = req.body;

        if (typeof isPinned !== "boolean") {
            return res.status(400).json({
                message: "isPinned must be a boolean"
            });
        }

        const thread = await Thread.findOneAndUpdate(
            {
                threadId: req.params.threadId,
                userId: req.user.id
            },
            {
                $set: {
                    isPinned: isPinned,
                    updatedAt: new Date()
                }
            },
            { new: true }
        );

        if (!thread) {
            return res.status(404).json({
                message: "Thread not found"
            });
        }

        res.status(200).json({
            message: "Pin status updated successfully",
            isPinned: thread.isPinned
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: "Internal Server Error"
        });
    }
});
router.patch("/thread/:threadId/rename", authMiddleware, async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Title is required"
            });
        }

        const thread = await Thread.findOneAndUpdate(
            {
                threadId: req.params.threadId,
                userId: req.user.id
            },
            {
                $set: {
                    title: title.trim()
                }
            },
            { new: true }
        );

        if (!thread) {
            return res.status(404).json({
                message: "Thread not found"
            });
        }

        res.status(200).json({
            message: "Chat renamed successfully",
            title: thread.title
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Failed to rename chat"
        });
    }
});
export default router;