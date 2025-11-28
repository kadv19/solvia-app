import mongoose from "mongoose";

const ActivitySchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        type: {
            type: String,
            required: true,
        },
        name: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: false,
        },
        duration: {
            type: Number, // in minutes
            required: false,
        },
        moodScore: {
            type: Number,
            required: false,
        },
    },
    { timestamps: true }
);

export default mongoose.models.Activity ||
    mongoose.model("Activity", ActivitySchema);
