import express from "express"
import "./config/env.js"
import cors from "cors"
import connectDB from "./config/db.js"
import userRouter from "./routes/userRoutes.js"
import chatRouter from "./routes/chatRoutes.js";
import messageRouter from "./routes/messageRoutes.js"
import creditsRouter from "./routes/creditsRoutes.js"
import { stripewebhooks } from "./controllers/webhooks.js"

const app = express()

await connectDB()

// Stripe webhooks
app.post("/api/stripe" ,express.raw({type : 'application/json'}), stripewebhooks)

//  Middleware
app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || true }))
app.use(express.json())


// Routes
app.get('/', (req,res)=> res.send('server is Live'))
app.use('/api/user', userRouter)
app.use('/api/chat',chatRouter)
app.use('/api/message', messageRouter)
app.use('/api/credit', creditsRouter)

app.use((err, req, res, next) => {
    console.error(err)
    res.status(500).json({ success: false, message: 'Internal server error' })
})


const PORT = process.env.PORT ||  3000


app.listen(PORT,()=>{
    console.log(`server is running on port ${PORT}`)
});







