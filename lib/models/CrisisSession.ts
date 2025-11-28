import mongoose from 'mongoose';

const EmotionReadingSchema = new mongoose.Schema({
    emotion: {
        type: String,
        required: true,
    },
    confidence: {
        type: Number,
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

const FollowUpMessageSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ['user', 'assistant'],
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

const CrisisSessionSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: false, // Optional for anonymous users
    },
    sessionId: {
        type: String,
        required: true,
        unique: true,
    },
    detectedKeyword: {
        type: String,
        required: true,
    },
    emotionReadings: [EmotionReadingSchema],
    heartRateReadings: [{
        value: Number,
        timestamp: {
            type: Date,
            default: Date.now,
        },
    }],
    interventionType: {
        type: String,
        enum: ['breathing', 'grounding', 'comfort'],
        required: true,
    },
    satisfied: {
        type: Boolean,
        default: false,
    },
    followUpMessages: [FollowUpMessageSchema],
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

export const CrisisSession = mongoose.models.CrisisSession || mongoose.model('CrisisSession', CrisisSessionSchema);
