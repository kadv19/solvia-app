import mongoose from "mongoose";

const PracticeSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true,
            unique: true,
        },
        title: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
            enum: ["Physical Wellness", "Mental Wellness", "Emotional Wellness", "Social Wellness", "Work-Life Balance"],
        },
        difficulty: {
            type: Number,
            required: true,
            min: 1,
            max: 3, // 1 = Beginner, 2 = Intermediate, 3 = Advanced
        },
        duration: {
            type: Number,
            required: true, // Duration in minutes
        },
        description: {
            type: String,
            required: true,
        },
        instructions: {
            type: [String],
            required: true,
        },
        benefits: {
            type: [String],
            required: true,
        },
        xpReward: {
            type: Number,
            default: 10,
        },
    },
    { timestamps: true }
);

export default mongoose.models.Practice || mongoose.model("Practice", PracticeSchema);
