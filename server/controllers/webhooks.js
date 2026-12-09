import Stripe from "stripe";
import User from "../models/user.js";
import Transaction from "../models/Transaction.js";

export const stripewebhooks = async (req, res) => {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
    const sig = req.headers["stripe-signature"]

    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET)
    } catch (error) {
        return res.status(400).send(`webhook Error: ${error.message}`)
    }

    try{
      switch (event.type){
        case "checkout.session.completed":{
            const session = event.data.object;
            if (session.payment_status !== 'paid') return res.json({ received: true, message: 'Payment not completed' })
            const {transactionId , appId} = session.metadata;


            if(appId === 'chatbot'){
                const transaction = await Transaction.findOne({_id:transactionId ,isPaid:false})
                if (!transaction) return res.json({ received: true, message: "Transaction already processed or not found" })

                // Update credits in user account

                await User.updateOne({_id: transaction.userId}, {$inc: {credits: transaction.credits}})

        // Update credit payment status
        transaction.isPaid = true;
        await transaction.save();
            }else{
                return res.json({received:true ,message:"Ignored event: Invalid app"})
            }
            break;
        }

        default:
            console.log("Unhandled event type:",event.type)
            break;
      }
      return res.json({received:true})
    }catch(error){
        console.error("Webhook processing error:", error)
        res.status(500).send("Internal Server Error")
    }
}
