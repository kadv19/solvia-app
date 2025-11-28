"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Check, Clock, Sparkles, Trophy, Flame, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Confetti from "react-confetti";
import { getPracticeById } from "@/lib/practice-recommender";
import { useSession } from "@/lib/contexts/session-context";

export default function PracticeDetailPage() {
    const params = useParams();
    const router = useRouter();
    const practiceId = params.id as string;
    const { user, isAuthenticated, loading } = useSession();

    const [practice, setPractice] = useState<any>(null);
    const [isCompleting, setIsCompleting] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [completionData, setCompletionData] = useState<any>(null);
    const [isCompleted, setIsCompleted] = useState(false);

    useEffect(() => {
        // Redirect if not authenticated
        if (!loading && !isAuthenticated) {
            router.push("/login");
            return;
        }

        const practiceData = getPracticeById(practiceId);
        setPractice(practiceData);

        // Check if already completed today
        const completedKey = `practice_${practiceId}_${new Date().toDateString()}`;
        const alreadyCompleted = localStorage.getItem(completedKey);
        if (alreadyCompleted) {
            setIsCompleted(true);
            setCompletionData(JSON.parse(alreadyCompleted));
        }
    }, [practiceId, isAuthenticated, loading, router]);

    const handleCompletePractice = async () => {
        setIsCompleting(true);

        try {
            // Get userId from localStorage (you should implement proper auth)
            const userId = localStorage.getItem("userId") || "demo-user";

            const response = await fetch("/api/practices/complete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId,
                    practiceId,
                }),
            });

            const data = await response.json();

            if (data.alreadyCompleted) {
                alert("You've already completed this practice today! Come back tomorrow.");
                setIsCompleting(false);
                return;
            }

            // Store completion in localStorage
            const completedKey = `practice_${practiceId}_${new Date().toDateString()}`;
            localStorage.setItem(completedKey, JSON.stringify(data));

            setCompletionData(data);
            setIsCompleted(true);
            setShowConfetti(true);

            // Hide confetti after 5 seconds
            setTimeout(() => {
                setShowConfetti(false);
            }, 5000);
        } catch (error) {
            console.error("Error completing practice:", error);
            alert("Failed to complete practice. Please try again.");
        } finally {
            setIsCompleting(false);
        }
    };

    if (!practice) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    const getDifficultyStars = (difficulty: number) => {
        return "⭐".repeat(difficulty);
    };

    return (
        <div className="min-h-screen relative overflow-hidden bg-background">
            {showConfetti && <Confetti recycle={false} numberOfPieces={500} />}

            {/* Background Elements */}
            <div className="absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute w-[500px] h-[500px] rounded-full blur-3xl top-0 -left-20 bg-gradient-to-r from-primary/20 to-transparent opacity-60 animate-pulse" />
                <div className="absolute w-[400px] h-[400px] rounded-full bg-secondary/10 blur-3xl bottom-0 right-0 animate-pulse delay-700" />
                <div className="absolute inset-0 bg-background/80 backdrop-blur-3xl" />
            </div>

            <div className="max-w-4xl mx-auto space-y-6 p-4 md:p-8 pt-20 relative z-10">
                {/* Back Button */}
                <Button
                    variant="ghost"
                    onClick={() => router.back()}
                    className="gap-2"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Practices
                </Button>

                {/* Completion Success Card */}
                <AnimatePresence>
                    {completionData && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <Card className="bg-gradient-to-r from-green-500/10 to-green-600/5 border-green-500/20">
                                <CardContent className="pt-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                                            <Check className="w-6 h-6 text-green-500" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-lg font-semibold text-green-700 dark:text-green-400">
                                                Practice Completed! 🎉
                                            </h3>
                                            <div className="flex gap-4 mt-2 text-sm">
                                                <span className="flex items-center gap-1">
                                                    <Sparkles className="w-4 h-4 text-yellow-500" />
                                                    +{completionData.xpEarned} XP
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Flame className="w-4 h-4 text-orange-500" />
                                                    {completionData.streak} day streak
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Practice Details */}
                <Card className="overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <Badge variant="secondary">{practice.category}</Badge>
                                    <Badge variant="outline">{getDifficultyStars(practice.difficulty)}</Badge>
                                </div>
                                <CardTitle className="text-3xl">{practice.title}</CardTitle>
                                <CardDescription className="text-base mt-2">
                                    {practice.description}
                                </CardDescription>
                            </div>
                        </div>
                        <div className="flex gap-4 mt-4 text-sm">
                            <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {practice.duration} minutes
                            </span>
                            <span className="flex items-center gap-1">
                                <Sparkles className="w-4 h-4 text-yellow-500" />
                                +{practice.xpReward} XP
                            </span>
                        </div>
                    </CardHeader>

                    <CardContent className="pt-6 space-y-8">
                        {/* Instructions */}
                        <div>
                            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm">
                                    1
                                </span>
                                Instructions
                            </h3>
                            <ol className="space-y-3">
                                {practice.instructions.map((instruction: string, index: number) => (
                                    <li key={index} className="flex gap-3">
                                        <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-sm shrink-0 mt-0.5">
                                            {index + 1}
                                        </span>
                                        <span className="text-muted-foreground">{instruction}</span>
                                    </li>
                                ))}
                            </ol>
                        </div>

                        {/* Benefits */}
                        <div>
                            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-sm">
                                    <Trophy className="w-4 h-4 text-green-500" />
                                </span>
                                Benefits
                            </h3>
                            <ul className="space-y-2">
                                {practice.benefits.map((benefit: string, index: number) => (
                                    <li key={index} className="flex items-center gap-2">
                                        <Check className="w-4 h-4 text-green-500 shrink-0" />
                                        <span className="text-muted-foreground">{benefit}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Complete Button */}
                        <div className="pt-4">
                            <Button
                                onClick={handleCompletePractice}
                                disabled={isCompleting || isCompleted}
                                className="w-full h-14 text-lg bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
                            >
                                {isCompleting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        Completing...
                                    </>
                                ) : completionData ? (
                                    <>
                                        <Check className="w-5 h-5 mr-2" />
                                        Completed!
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-5 h-5 mr-2" />
                                        Complete This Practice
                                    </>
                                )}
                            </Button>
                            {completionData && (
                                <p className="text-center text-sm text-muted-foreground mt-2">
                                    Great job! Try another practice or come back tomorrow.
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
