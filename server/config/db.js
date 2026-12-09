import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        mongoose.connection.on('connected', () => console.log('Database connected'))

        const mongoUri = process.env.MONGODB_URI
        if (!mongoUri) throw new Error('MONGODB_URI is not configured')
        // MongoDB credentials may contain characters that must be URL-encoded.
        // Preserve already encoded values while encoding raw special characters.
        const normalizedUri = mongoUri.replace(/^(mongodb(?:\+srv)?:\/\/)([^:]+):(.+)@([^@/]+)(.*)$/, (_match, scheme, username, password, host, suffix) => {
            const encodeCredential = (value) => {
                try { return encodeURIComponent(decodeURIComponent(value)) }
                catch { return encodeURIComponent(value) }
            }
            return `${scheme}${encodeCredential(username)}:${encodeCredential(password)}@${host}${suffix}`
        })
        await mongoose.connect(normalizedUri, { dbName: 'chatbot', serverSelectionTimeoutMS: 10000 })
    } catch (error) {
        console.error('Database connection failed:', error.message)
        throw error
    }
}

export default connectDB;
