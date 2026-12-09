import Chat from "../models/Chat.js"

//API Controller for creating a new chat
export const createChat = async (req,res) => {
    try {
        const userId = req.user._id

        const chatData = {
            userId,
            messages:[],
            name:"New Chat",
            userName:req.user.name
        }

        const chat = await Chat.create(chatData)
        res.status(201).json({success:true, chat})
    }catch(error){
        res.json({ success: false, message:error.message});
    }
}

//API controller for getting all chats 

export const getChats = async (req,res) => {
    try {
        const userId = req.user._id
        const chats = await Chat.find({userId}).sort({updatedAt: -1})
       
        res.json({success:true, chats})
    }catch(error){
        res.json({ success: false, message:error.message});
    }
}

//API controller for deleting a chat

export const deleteChat = async (req,res) => {
    try {
        const userId = req.user._id
        const {chatId}  = req.body

        const result = await Chat.deleteOne({_id: chatId , userId})
        if (!result.deletedCount) return res.status(404).json({ success: false, message: 'Chat not found' })
       
        res.json({success: true,message: "chats Deleted"})
    }catch(error){
        res.json({ success: false, message:error.message});
    }
}
