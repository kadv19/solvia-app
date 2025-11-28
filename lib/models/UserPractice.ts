import mongoose from "mongoose";

const UserPracticeSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        practiceId: {
            type: String,
            required: true,
        },
        completedAt: {
            type: Date,
            default: Date.now,
        },
        difficulty: {
            type: Number, // User's rating of difficulty (1-5)
        },
        feedback: {
            type: String,
        },
    },
    { timestamps: true }
);

// Index for efficient queries
UserPracticeSchema.index({ userId: 1, practiceId: 1, completedAt: -1 });

export default mongoose.models.UserPractice || mongoose.model("UserPractice", UserPracticeSchema);
