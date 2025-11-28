export interface Practice {
    id: string;
    title: string;
    category: "Physical Wellness" | "Mental Wellness" | "Emotional Wellness" | "Social Wellness" | "Work-Life Balance";
    difficulty: 1 | 2 | 3;
    duration: number; // minutes
    description: string;
    instructions: string[];
    benefits: string[];
    xpReward: number;
}

export const practices: Practice[] = [
    // ===== PHYSICAL WELLNESS =====
    {
        id: "physical-morning-stretch",
        title: "5-Minute Morning Stretch",
        category: "Physical Wellness",
        difficulty: 1,
        duration: 5,
        description: "Gentle full-body stretching routine to wake up your muscles and boost energy.",
        instructions: [
            "Stand with feet hip-width apart",
            "Reach arms overhead and stretch tall (30 seconds)",
            "Bend forward and touch your toes (30 seconds)",
            "Rotate your shoulders backward 10 times",
            "Do 10 gentle neck rolls (5 each direction)",
            "Finish with 5 deep breaths"
        ],
        benefits: ["Increases flexibility", "Boosts morning energy", "Reduces muscle tension"],
        xpReward: 10
    },
    {
        id: "physical-hydration-tracker",
        title: "Daily Hydration Challenge",
        category: "Physical Wellness",
        difficulty: 1,
        duration: 1,
        description: "Track and complete your daily water intake goal of 8 glasses.",
        instructions: [
            "Set a goal of 8 glasses (2 liters) of water",
            "Keep a water bottle at your desk",
            "Drink 1 glass every 1-2 hours",
            "Mark each glass in your tracker",
            "Celebrate when you reach 8 glasses!"
        ],
        benefits: ["Improves energy", "Supports metabolism", "Enhances focus"],
        xpReward: 10
    },
    {
        id: "physical-15min-walk",
        title: "15-Minute Nature Walk",
        category: "Physical Wellness",
        difficulty: 1,
        duration: 15,
        description: "A refreshing outdoor walk to boost mood and physical health.",
        instructions: [
            "Put on comfortable shoes",
            "Step outside and find a pleasant route",
            "Walk at a comfortable pace for 15 minutes",
            "Notice your surroundings (trees, sky, sounds)",
            "Take 5 deep breaths before heading back"
        ],
        benefits: ["Boosts mood", "Increases cardiovascular health", "Reduces stress"],
        xpReward: 15
    },
    {
        id: "physical-sleep-hygiene",
        title: "Sleep Hygiene Routine",
        category: "Physical Wellness",
        difficulty: 2,
        duration: 10,
        description: "Evening routine to prepare your body and mind for restful sleep.",
        instructions: [
            "Set a consistent bedtime (e.g., 10 PM)",
            "Turn off screens 30 minutes before bed",
            "Dim the lights in your room",
            "Do 5 minutes of gentle stretching",
            "Read a book or journal for 10 minutes",
            "Practice 4-7-8 breathing in bed"
        ],
        benefits: ["Improves sleep quality", "Reduces insomnia", "Enhances recovery"],
        xpReward: 20
    },
    {
        id: "physical-progressive-relaxation",
        title: "Progressive Muscle Relaxation",
        category: "Physical Wellness",
        difficulty: 2,
        duration: 10,
        description: "Systematically tense and relax muscle groups to release physical tension.",
        instructions: [
            "Lie down or sit comfortably",
            "Tense your feet for 5 seconds, then relax",
            "Move up to calves, thighs, abdomen",
            "Continue with hands, arms, shoulders",
            "Finish with face and jaw muscles",
            "Notice the difference between tension and relaxation"
        ],
        benefits: ["Reduces physical tension", "Lowers anxiety", "Improves body awareness"],
        xpReward: 20
    },

    // ===== MENTAL WELLNESS =====
    {
        id: "mental-gratitude-journal",
        title: "3-Gratitudes Journal",
        category: "Mental Wellness",
        difficulty: 1,
        duration: 2,
        description: "Write down three things you're grateful for to rewire your brain for positivity.",
        instructions: [
            "Grab a notebook or open a notes app",
            "Think about your day",
            "Write down 3 specific things you're grateful for",
            "Be specific (e.g., 'My friend's supportive text' not just 'friends')",
            "Read them aloud to yourself"
        ],
        benefits: ["Increases happiness", "Reduces depression", "Improves perspective"],
        xpReward: 10
    },
    {
        id: "mental-478-breathing",
        title: "4-7-8 Breathing Technique",
        category: "Mental Wellness",
        difficulty: 1,
        duration: 3,
        description: "Calming breath pattern to activate your parasympathetic nervous system.",
        instructions: [
            "Sit comfortably with your back straight",
            "Exhale completely through your mouth",
            "Inhale through your nose for 4 counts",
            "Hold your breath for 7 counts",
            "Exhale through your mouth for 8 counts",
            "Repeat 4 times"
        ],
        benefits: ["Reduces anxiety", "Lowers heart rate", "Promotes calm"],
        xpReward: 10
    },
    {
        id: "mental-5min-meditation",
        title: "5-Minute Mindfulness Meditation",
        category: "Mental Wellness",
        difficulty: 2,
        duration: 5,
        description: "Simple meditation to anchor yourself in the present moment.",
        instructions: [
            "Find a quiet space and sit comfortably",
            "Close your eyes or soften your gaze",
            "Focus on your breath (in and out)",
            "When your mind wanders, gently return to your breath",
            "Notice sensations in your body without judgment",
            "After 5 minutes, slowly open your eyes"
        ],
        benefits: ["Improves focus", "Reduces stress", "Enhances self-awareness"],
        xpReward: 15
    },
    {
        id: "mental-thought-challenging",
        title: "Cognitive Restructuring Worksheet",
        category: "Mental Wellness",
        difficulty: 2,
        duration: 10,
        description: "Identify and challenge negative thought patterns using CBT techniques.",
        instructions: [
            "Write down a negative thought you had today",
            "Identify the emotion it caused (e.g., anxiety, sadness)",
            "Ask: 'What evidence supports this thought?'",
            "Ask: 'What evidence contradicts this thought?'",
            "Reframe: Write a more balanced, realistic thought",
            "Notice how your emotion shifts"
        ],
        benefits: ["Reduces negative thinking", "Builds resilience", "Improves mood"],
        xpReward: 20
    },
    {
        id: "mental-digital-detox",
        title: "1-Hour Digital Detox",
        category: "Mental Wellness",
        difficulty: 2,
        duration: 60,
        description: "Disconnect from screens to recharge your mental energy.",
        instructions: [
            "Choose a 1-hour window (e.g., 7-8 PM)",
            "Turn off phone, computer, TV",
            "Engage in offline activities (read, walk, cook)",
            "Notice how you feel without digital stimulation",
            "Reflect on the experience in a journal"
        ],
        benefits: ["Reduces mental fatigue", "Improves sleep", "Enhances presence"],
        xpReward: 25
    },

    // ===== EMOTIONAL WELLNESS =====
    {
        id: "emotional-wheel-exercise",
        title: "Emotion Wheel Identification",
        category: "Emotional Wellness",
        difficulty: 1,
        duration: 3,
        description: "Use an emotion wheel to precisely identify and name your feelings.",
        instructions: [
            "Look at an emotion wheel (search online or use a printout)",
            "Start with the core emotion (e.g., sad, angry, happy)",
            "Narrow down to a more specific emotion (e.g., lonely, frustrated, content)",
            "Write down: 'I feel [emotion] because [reason]'",
            "Notice where you feel this emotion in your body"
        ],
        benefits: ["Increases emotional awareness", "Improves communication", "Reduces overwhelm"],
        xpReward: 10
    },
    {
        id: "emotional-self-compassion",
        title: "Self-Compassion Break",
        category: "Emotional Wellness",
        difficulty: 1,
        duration: 5,
        description: "Practice treating yourself with the same kindness you'd offer a friend.",
        instructions: [
            "Think of a situation causing you stress",
            "Place your hand on your heart",
            "Say: 'This is a moment of suffering'",
            "Say: 'Suffering is part of being human'",
            "Say: 'May I be kind to myself in this moment'",
            "Take 3 deep breaths"
        ],
        benefits: ["Reduces self-criticism", "Increases resilience", "Improves self-esteem"],
        xpReward: 10
    },
    {
        id: "emotional-feelings-journal",
        title: "Daily Feelings Journal",
        category: "Emotional Wellness",
        difficulty: 2,
        duration: 10,
        description: "Process emotions through expressive writing.",
        instructions: [
            "Set a timer for 10 minutes",
            "Write freely about how you're feeling",
            "Don't worry about grammar or structure",
            "Include: What happened? How did I feel? Why?",
            "End with: 'What do I need right now?'",
            "Read it back to yourself"
        ],
        benefits: ["Processes emotions", "Reduces anxiety", "Increases clarity"],
        xpReward: 15
    },
    {
        id: "emotional-dbt-stop",
        title: "DBT STOP Skill",
        category: "Emotional Wellness",
        difficulty: 2,
        duration: 5,
        description: "Emergency skill to pause and respond wisely in intense moments.",
        instructions: [
            "S - Stop: Freeze. Don't react immediately",
            "T - Take a step back: Physically or mentally distance yourself",
            "O - Observe: Notice what's happening inside and outside",
            "P - Proceed mindfully: Choose a wise action",
            "Practice this when you feel triggered"
        ],
        benefits: ["Reduces impulsive reactions", "Improves emotional regulation", "Builds mindfulness"],
        xpReward: 15
    },
    {
        id: "emotional-opposite-action",
        title: "Opposite-to-Emotion Action",
        category: "Emotional Wellness",
        difficulty: 3,
        duration: 15,
        description: "Act opposite to your emotional urge to change the emotion itself.",
        instructions: [
            "Identify the emotion you're feeling (e.g., sadness, anger)",
            "Notice the urge (e.g., isolate, lash out)",
            "Do the opposite (e.g., reach out to a friend, speak calmly)",
            "Observe how the emotion shifts",
            "Reflect: 'What did I learn?'"
        ],
        benefits: ["Changes emotional patterns", "Builds emotional flexibility", "Reduces suffering"],
        xpReward: 30
    },

    // ===== SOCIAL WELLNESS =====
    {
        id: "social-active-listening",
        title: "Active Listening Practice",
        category: "Social Wellness",
        difficulty: 1,
        duration: 10,
        description: "Fully focus on understanding someone without planning your response.",
        instructions: [
            "Choose a conversation today",
            "Put away distractions (phone, laptop)",
            "Make eye contact and nod",
            "Don't interrupt or plan your response",
            "Reflect back: 'It sounds like you're saying...'",
            "Ask a follow-up question"
        ],
        benefits: ["Strengthens relationships", "Improves empathy", "Reduces misunderstandings"],
        xpReward: 10
    },
    {
        id: "social-gratitude-text",
        title: "Gratitude Text Challenge",
        category: "Social Wellness",
        difficulty: 1,
        duration: 2,
        description: "Send a heartfelt message to someone you appreciate.",
        instructions: [
            "Think of someone who's helped or supported you",
            "Write a specific message (e.g., 'Thank you for listening yesterday')",
            "Send it without expecting a response",
            "Notice how you feel after sending it"
        ],
        benefits: ["Strengthens bonds", "Boosts mood", "Fosters gratitude"],
        xpReward: 10
    },
    {
        id: "social-boundary-setting",
        title: "Boundary-Setting Script",
        category: "Social Wellness",
        difficulty: 2,
        duration: 10,
        description: "Practice saying 'no' or setting limits in a respectful way.",
        instructions: [
            "Identify a situation where you need a boundary",
            "Use this script: 'I appreciate [X], but I need to [Y]'",
            "Example: 'I appreciate the invite, but I need to rest tonight'",
            "Practice saying it out loud 3 times",
            "Commit to using it this week"
        ],
        benefits: ["Reduces resentment", "Improves self-respect", "Protects energy"],
        xpReward: 20
    },
    {
        id: "social-quality-time",
        title: "Quality Time Planner",
        category: "Social Wellness",
        difficulty: 2,
        duration: 15,
        description: "Schedule intentional, distraction-free time with a loved one.",
        instructions: [
            "Choose someone you want to connect with",
            "Pick a specific activity (coffee, walk, game night)",
            "Set a date and time",
            "During the time: no phones, full presence",
            "Afterward, reflect: 'How did this feel?'"
        ],
        benefits: ["Deepens connections", "Reduces loneliness", "Increases joy"],
        xpReward: 20
    },
    {
        id: "social-empathy-exercise",
        title: "Perspective-Taking Exercise",
        category: "Social Wellness",
        difficulty: 3,
        duration: 15,
        description: "Practice seeing a situation from another person's perspective.",
        instructions: [
            "Think of a recent conflict or misunderstanding",
            "Write down your perspective",
            "Now write down the other person's possible perspective",
            "Ask: 'What might they have been feeling?'",
            "Identify one thing you could do differently next time"
        ],
        benefits: ["Builds empathy", "Reduces conflict", "Improves relationships"],
        xpReward: 25
    },

    // ===== WORK-LIFE BALANCE =====
    {
        id: "worklife-eisenhower-matrix",
        title: "Eisenhower Matrix Prioritization",
        category: "Work-Life Balance",
        difficulty: 2,
        duration: 10,
        description: "Organize tasks by urgency and importance to reduce overwhelm.",
        instructions: [
            "Draw a 2x2 grid (Urgent/Not Urgent, Important/Not Important)",
            "List all your tasks",
            "Place each task in a quadrant",
            "Do: Urgent + Important",
            "Schedule: Important but Not Urgent",
            "Delegate: Urgent but Not Important",
            "Delete: Neither Urgent nor Important"
        ],
        benefits: ["Reduces overwhelm", "Improves focus", "Increases productivity"],
        xpReward: 20
    },
    {
        id: "worklife-time-blocking",
        title: "Time-Blocking Tutorial",
        category: "Work-Life Balance",
        difficulty: 2,
        duration: 15,
        description: "Allocate specific time blocks for different activities to prevent burnout.",
        instructions: [
            "Review your calendar for tomorrow",
            "Block 2-3 hours for deep work (no interruptions)",
            "Block 1 hour for meetings/emails",
            "Block 30 minutes for breaks",
            "Block 1 hour for personal time (exercise, hobbies)",
            "Stick to the schedule as much as possible"
        ],
        benefits: ["Prevents burnout", "Increases efficiency", "Protects personal time"],
        xpReward: 20
    },
    {
        id: "worklife-saying-no",
        title: "The Art of Saying 'No'",
        category: "Work-Life Balance",
        difficulty: 2,
        duration: 10,
        description: "Practice declining requests that don't align with your priorities.",
        instructions: [
            "Identify a request you want to decline",
            "Use this template: 'I appreciate the opportunity, but I'm unable to commit right now'",
            "Offer an alternative if appropriate (e.g., 'Can we revisit this next month?')",
            "Practice saying it out loud 3 times",
            "Commit to using it this week"
        ],
        benefits: ["Protects time", "Reduces stress", "Builds assertiveness"],
        xpReward: 20
    },
    {
        id: "worklife-shutdown-ritual",
        title: "End-of-Day Shutdown Ritual",
        category: "Work-Life Balance",
        difficulty: 1,
        duration: 10,
        description: "Create a clear boundary between work and personal time.",
        instructions: [
            "At the end of your workday, review what you accomplished",
            "Write down 3 tasks for tomorrow",
            "Close all work apps and tabs",
            "Say out loud: 'Work is done for today'",
            "Do a 5-minute transition activity (walk, stretch, music)",
            "Begin your personal time"
        ],
        benefits: ["Reduces work stress", "Improves work-life balance", "Enhances relaxation"],
        xpReward: 15
    },
    {
        id: "worklife-workload-assessment",
        title: "Workload Assessment Tool",
        category: "Work-Life Balance",
        difficulty: 3,
        duration: 20,
        description: "Evaluate your current workload and identify areas for adjustment.",
        instructions: [
            "List all your current responsibilities",
            "Rate each on: Time required (1-10), Energy required (1-10), Importance (1-10)",
            "Identify tasks with high time/energy but low importance",
            "Ask: 'Can I delegate, automate, or eliminate any of these?'",
            "Create an action plan to adjust your workload",
            "Schedule a follow-up review in 2 weeks"
        ],
        benefits: ["Prevents burnout", "Increases clarity", "Improves decision-making"],
        xpReward: 30
    },
];
