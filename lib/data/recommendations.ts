export interface Recommendation {
    title: string;
    description: string;
    actionItems: string[];
}

export const wellnessRecommendations: Record<string, Recommendation> = {
    "Physical Wellness": {
        title: "Boost Your Physical Vitality",
        description: "Your physical wellness score suggests you could benefit from more focus on your body's needs. Small changes in sleep, diet, and movement can have a huge impact.",
        actionItems: [
            "Try the 20-20-20 rule: Every 20 minutes, look at something 20 feet away for 20 seconds to reduce eye strain.",
            "Aim for 7-9 hours of sleep by setting a consistent bedtime routine.",
            "Hydrate! Keep a water bottle at your desk and sip throughout the day.",
            "Incorporate a 15-minute walk into your lunch break."
        ]
    },
    "Mental Wellness": {
        title: "Nurture Your Mind",
        description: "It looks like your mental wellness could use some attention. Prioritizing your mental health is key to resilience and happiness.",
        actionItems: [
            "Practice the 4-7-8 breathing technique when you feel stressed.",
            "Start a gratitude journal: Write down 3 things you're grateful for each morning.",
            "Take regular 'tech-free' breaks to disconnect and recharge.",
            "Consider mindfulness meditation for 5-10 minutes daily."
        ]
    },
    "Professional Wellness": {
        title: "Enhance Work-Life Harmony",
        description: "Your professional wellness score indicates some challenges. Finding balance and purpose at work is essential for long-term satisfaction.",
        actionItems: [
            "Set clear boundaries: Define when your work day ends and stick to it.",
            "Prioritize tasks using the Eisenhower Matrix (Urgent vs. Important).",
            "Communicate with your manager about your workload if it feels unmanageable.",
            "Take short micro-breaks between deep work sessions."
        ]
    },
    "Social Wellness": {
        title: "Strengthen Your Connections",
        description: "Social wellness is about meaningful connections. Building a support network can greatly improve your overall well-being.",
        actionItems: [
            "Reach out to a friend or family member you haven't spoken to in a while.",
            "Join a club or group related to a hobby you enjoy.",
            "Practice active listening in your conversations today.",
            "Schedule quality time with loved ones without distractions."
        ]
    }
};
