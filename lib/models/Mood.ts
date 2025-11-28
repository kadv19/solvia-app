import mongoose from "mongoose";

const MoodSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        score: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        note: {
            type: String,
            required: false,
        },
    },
    { timestamps: true }
);

export default mongoose.models.Mood || mongoose.model("Mood", MoodSchema);
