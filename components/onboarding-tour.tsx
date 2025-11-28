"use client";

import { useEffect } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

export function useOnboardingTour() {
    useEffect(() => {
        // Check if user has seen the tour
        const hasSeenTour = localStorage.getItem("hasSeenOnboardingTour");

        if (!hasSeenTour) {
            // Small delay to ensure DOM is ready
            const timer = setTimeout(() => {
                startTour();
            }, 1000);

            return () => clearTimeout(timer);
        }
    }, []);

    const startTour = () => {
        console.log("🎯 Starting dashboard tour...");

        // Check if elements exist
        const quizBtn = document.querySelector('[data-tour="wellness-quiz"]');
        const practicesBtn = document.querySelector('[data-tour="practices"]');
        const therapyBtn = document.querySelector('[data-tour="therapy"]');
        const moodBtn = document.querySelector('[data-tour="mood-tracker"]');

        console.log("Elements found:", {
            quiz: !!quizBtn,
            practices: !!practicesBtn,
            therapy: !!therapyBtn,
            mood: !!moodBtn
        });

        const driverObj = driver({
            showProgress: true,
            steps: [
                {
                    element: "body",
                    popover: {
                        title: "Welcome to Solvia! 👋",
                        description: "Let's take a quick tour to help you get started with your wellness journey.",
                        side: "top",
                        align: "center",
                    },
                },
                {
                    element: '[data-tour="wellness-quiz"]',
                    popover: {
                        title: "Daily Wellness Quiz 🧠",
                        description: "Start here to assess your current wellness across 5 key areas: Physical, Mental, Emotional, Social, and Work-Life Balance.",
                        side: "bottom",
                        align: "start",
                    },
                },
                {
                    element: '[data-tour="practices"]',
                    popover: {
                        title: "Personalized Practices ✨",
                        description: "After completing the quiz, you'll get personalized practice recommendations to help you improve in your weak areas.",
                        side: "bottom",
                        align: "start",
                    },
                },
                {
                    element: '[data-tour="therapy"]',
                    popover: {
                        title: "AI Therapy Sessions 💬",
                        description: "Talk to our AI therapist anytime you need support. It's private, judgment-free, and available 24/7.",
                        side: "left",
                        align: "start",
                    },
                },
                {
                    element: '[data-tour="mood-tracker"]',
                    popover: {
                        title: "Track Your Mood 💖",
                        description: "Log your daily mood to track patterns and see how you're progressing over time.",
                        side: "bottom",
                        align: "start",
                    },
                },
                {
                    element: "body",
                    popover: {
                        title: "You're All Set! 🎉",
                        description: "Start with the Wellness Quiz to get your personalized recommendations. Remember, small steps lead to big changes!",
                        side: "top",
                        align: "center",
                    },
                },
            ],
            onDestroyStarted: () => {
                // Mark tour as seen
                localStorage.setItem("hasSeenOnboardingTour", "true");
                driverObj.destroy();
            },
        });

        driverObj.drive();
    };

    return { startTour };
}

export function OnboardingTourTrigger() {
    const startTour = () => {
        console.log("🎯 Manual tour trigger clicked");
        // Clear the flag and start tour
        localStorage.removeItem("hasSeenOnboardingTour");

        const driverObj = driver({
            showProgress: true,
            steps: [
                {
                    element: "body",
                    popover: {
                        title: "Welcome to Solvia! 👋",
                        description: "Let's take a quick tour to help you get started with your wellness journey.",
                        side: "top",
                        align: "center",
                    },
                },
                {
                    element: '[data-tour="wellness-quiz"]',
                    popover: {
                        title: "Daily Wellness Quiz 🧠",
                        description: "Start here to assess your current wellness across 5 key areas.",
                        side: "bottom",
                        align: "start",
                    },
                },
                {
                    element: '[data-tour="practices"]',
                    popover: {
                        title: "Personalized Practices ✨",
                        description: "Get personalized practice recommendations to improve in your weak areas.",
                        side: "bottom",
                        align: "start",
                    },
                },
                {
                    element: '[data-tour="therapy"]',
                    popover: {
                        title: "AI Therapy Sessions 💬",
                        description: "Talk to our AI therapist anytime. Private, judgment-free, 24/7.",
                        side: "left",
                        align: "start",
                    },
                },
                {
                    element: '[data-tour="mood-tracker"]',
                    popover: {
                        title: "Track Your Mood 💖",
                        description: "Log your daily mood to track patterns and progress.",
                        side: "bottom",
                        align: "start",
                    },
                },
                {
                    element: "body",
                    popover: {
                        title: "You're All Set! 🎉",
                        description: "Start with the Wellness Quiz to get personalized recommendations!",
                        side: "top",
                        align: "center",
                    },
                },
            ],
            onDestroyStarted: () => {
                localStorage.setItem("hasSeenOnboardingTour", "true");
                driverObj.destroy();
            },
        });

        driverObj.drive();
    };

    return (
        <button
            onClick={startTour}
            className="fixed bottom-4 right-4 z-50 px-4 py-2 bg-primary text-white rounded-full shadow-lg hover:bg-primary/90 transition-all text-sm font-medium"
        >
            🎯 Start Tour
        </button>
    );
}
export function useLandingPageTour() {
    useEffect(() => {
        const hasSeenTour = localStorage.getItem("hasSeenLandingTour");

        if (!hasSeenTour) {
            const timer = setTimeout(() => {
                startTour();
            }, 1500); // Slightly longer delay for landing page animations

            return () => clearTimeout(timer);
        }
    }, []);

    const startTour = () => {
        const driverObj = driver({
            showProgress: true,
            steps: [
                {
                    element: "body",
                    popover: {
                        title: "Welcome to Solvia! 🌿",
                        description: "Your AI companion for emotional well-being. Let's see how we can help you.",
                        side: "top",
                        align: "center",
                    },
                },
                {
                    element: '[data-tour="emotion-slider"]',
                    popover: {
                        title: "Check In With Yourself 💙",
                        description: "Use this slider to express how you're feeling right now. It helps us understand your state of mind.",
                        side: "bottom",
                        align: "center",
                    },
                },
                {
                    element: '[data-tour="begin-journey"]',
                    popover: {
                        title: "Start Your Journey 🚀",
                        description: "Click here to access our full suite of wellness tools, including AI therapy, quizzes, and personalized practices.",
                        side: "top",
                        align: "center",
                    },
                },
            ],
            onDestroyStarted: () => {
                localStorage.setItem("hasSeenLandingTour", "true");
                driverObj.destroy();
            },
        });

        driverObj.drive();
    };

    return { startTour };
}
