import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ["user", "assistant", "system"],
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

const ChatSessionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        messages: [MessageSchema],
        status: {
            type: String,
            enum: ["active", "completed", "archived"],
            default: "active",
        },
    },
    { timestamps: true }
);

export default mongoose.models.ChatSession ||
    mongoose.model("ChatSession", ChatSessionSchema);
