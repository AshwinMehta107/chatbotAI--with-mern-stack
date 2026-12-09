import axios from "axios"
import Chat from "../models/Chat.js"
import User from "../models/user.js"
import imageKit from "../config/imagekit.js"
import openai from "../config/openai.js";




// Text-based AI Chat Message controller

export const textMessageController = async (req,res) => {
    try {
        const userId = req.user._id

        const { chatId, prompt } = req.body
        if (!chatId || !prompt?.trim()) return res.status(400).json({ success: false, message: 'chatId and prompt are required' })

        const chat = await Chat.findOne({ userId, _id: chatId })
        if (!chat) return res.json({ success: false, message: "Chat not found" })
        if (req.user.credits < 1) return res.json({ success: false, message: "Not enough credits" })

       chat.messages.push({ role: 'user', content: prompt.trim(), timestamp: Date.now(), isImage: false })
       const {choices} = await openai.chat.completions.create({
    model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    messages: [
        {   role: "system",
            content: "You are a helpful assistant."
        },

        {
            role: "user",
            content:prompt,
        },
    ],
});

    const reply = { role: 'assistant', content: choices[0]?.message?.content || 'No response was generated.', timestamp: Date.now(), isImage: false }
   chat.messages.push(reply)
   await chat.save()
   await User.updateOne({_id: userId},{$inc:{credits:-1}})
     res.json({success: true, reply })

    } catch (error) {
   res.json({success: false , message:error.message })

    }
}

//Image generation Message Controller
export const imageMessageController = async (req , res ) => {
     try {
         const userId = req.user._id;

         // Check credits
         if(req.user.credits < 2){
           return res.json({success:false, message:"You don't have enough credits to use this feature" })
         }
         const { prompt, chatId, isPublished = false } = req.body
         if (!chatId || !prompt?.trim()) return res.status(400).json({ success: false, message: 'chatId and prompt are required' })

         // Find chat
         const chat = await Chat.findOne({ userId, _id: chatId })
         if (!chat) return res.json({ success: false, message: "Chat not found" })


         //Push user message
        chat.messages.push({
            role:"user",
            content:prompt,
            timestamp:Date.now(), isImage:false});

            //Encode the prompt
            const encodedPrompt = encodeURIComponent(prompt)

            // Construct Image AI generation URL
            const generateImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/chatbotAI/${Date.now()}.png?tr=w-800,h-800`;

            // Trigger generate by fetching from ImageKit

            const aiImageResponse = await axios.get(generateImageUrl,{responseType:"arraybuffer"})

            //Convert to Base64
            const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data).toString('base64')}`;



            //Upload to ImageKit Media Library
           const uploadResponse = await imagekit.upload({
            file:base64Image,
            fileName:`${Date.now()}.png`,
            folder: "quickgpt"
           })


           const reply =
           {role:'assistant',
            content: uploadResponse.url,
            timestamp: Date.now(), isImage:true,
            isPublished
        }
           chat.messages.push(reply)
           await chat.save()
           await User.updateOne({_id: userId},{$inc: {credits: -2}})
           res.json({success: true, reply })

        }catch (error){
            res.json({ success: false, message: error.message })
            }
            
     
}
