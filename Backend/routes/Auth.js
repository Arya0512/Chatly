import express from "express"
import mongoose from "mongoose"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import User from "../models/User.js"
import authMiddleware from "../middleware/authMiddleware.js";
const router=express.Router();

router.post("/register",async(req,res)=>{
    try{
        const {name,email,password}=req.body;

        const existing= await User.findOne({email});
        if(existing){
            return res.status(400).json({error:"User already exists"});
        }

        const hash=await bcrypt.hash(password,10);
        const newuser=new User({name,email,password:hash});
        await newuser.save();

        const token=jwt.sign({id:newuser._id},process.env.JWT_SECRET,{expiresIn:"1h"});

        res.status(201).json({token});
    }catch(err){
        console.log(err);
    }
});
router.post("/login",async(req,res)=>{
    try{
        const {email,password}=req.body;

        const user=await User.findOne({email});
        if(!user){
            return res.status(401).json({error:"invalid email or password"});
        }
        const isValid=await bcrypt.compare(password,user.password)
        if(!isValid){
            return res.status(401).json({error:"Invalid eamil or password"});
        }
        const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:"1h"});

        res.status(201).json({token});        
    }catch(err){
        console.log(err);
    }

})

// Get logged-in user's details
router.get("/me", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("name email");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            user
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Server error"
        });
    }
});


export default router;