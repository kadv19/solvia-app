"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Trophy, Flame, Star, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/contexts/session-context";

interface Practice {
    id: string;
    title: string;
    category: string;
    difficulty: number;
    duration: number;
    description: string;
    xpReward: number;
}

interface Recommendation {
    category: string;
    score: number;
    recommendedPractices: Practice[];
}

export default function PracticesPage() {
    const router = useRouter();
    const { user, isAuthenticated, loading } = useSession();
    const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [userStats, setUserStats] = useState({
        streak: 0,
        totalXP: 0,
        level: 1,
    });

    useEffect(() => {
        // Redirect if not authenticated
        if (!loading && !isAuthenticated) {
            router.push("/login");
            return;
        }

        if (isAuthenticated) {
            loadRecommendations();
        }
    }, [isAuthenticated, loading, router]);

    const loadRecommendations = async () => {
        try {
            // Get quiz scores from localStorage
            const scoresStr = localStorage.getItem("quizScores");
            if (!scoresStr) {
                setIsLoading(false);
                return;
            }

            const scores = JSON.parse(scoresStr);

            // Fetch recommendations
            const response = await fetch("/api/practices/recommendations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ scores, userLevel: 1 }),
            });

            const data = await response.json();
            setRecommendations(data.recommendations || []);
        } catch (error) {
            console.error("Error loading recommendations:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const getDifficultyStars = (difficulty: number) => {
        return "⭐".repeat(difficulty);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (recommendations.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <Card className="max-w-md">
                    <CardContent className="pt-6 text-center space-y-4">
                        <Sparkles className="w-12 h-12 mx-auto text-primary" />
                        <h2 className="text-2xl font-bold">No Recommendations Yet</h2>
                        <p className="text-muted-foreground">
                            Complete the wellness quiz first to get personalized practice recommendations!
                        </p>
                        <Link href="/quiz">
                            <Button className="w-full">Take the Quiz</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen relative overflow-hidden bg-background">
            {/* Background Elements */}
            <div className="absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute w-[500px] h-[500px] rounded-full blur-3xl top-0 -left-20 bg-gradient-to-r from-primary/20 to-transparent opacity-60 animate-pulse" />
                <div className="absolute w-[400px] h-[400px] rounded-full bg-secondary/10 blur-3xl bottom-0 right-0 animate-pulse delay-700" />
                <div className="absolute inset-0 bg-background/80 backdrop-blur-3xl" />
            </div>

            <div className="max-w-6xl mx-auto space-y-8 p-4 md:p-8 pt-20 relative z-10">
                {/* Header */}
                <div className="text-center space-y-4 mb-12">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-3 text-4xl md:text-5xl font-bold tracking-tight"
                    >
                        <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-primary" />
                        <span className="bg-gradient-to-r from-primary via-primary/90 to-secondary bg-clip-text text-transparent">
                            Your Practice Journey
                        </span>
                    </motion.div>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Personalized practices to help you level up in your weak areas
                    </p>
                </div>

                {/* Stats Dashboard */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4"
                >
                    <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-orange-500/20">
                        <CardContent className="pt-6 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center">
                                <Flame className="w-6 h-6 text-orange-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Current Streak</p>
                                <p className="text-2xl font-bold">{userStats.streak} days</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/20">
                        <CardContent className="pt-6 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center">
                                <Star className="w-6 h-6 text-yellow-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Total XP</p>
                                <p className="text-2xl font-bold">{userStats.totalXP} XP</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
                        <CardContent className="pt-6 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                                <Trophy className="w-6 h-6 text-purple-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Level</p>
                                <p className="text-2xl font-bold">Level {userStats.level}</p>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Recommendations by Category */}
                <div className="space-y-8">
                    {recommendations.map((rec, index) => (
                        <motion.div
                            key={rec.category}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + index * 0.1 }}
                        >
                            <Card className="overflow-hidden">
                                <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-2xl">{rec.category}</CardTitle>
                                            <CardDescription>
                                                Score: {rec.score}% - Let's improve this together!
                                            </CardDescription>
                                        </div>
                                        <Badge variant="secondary" className="text-lg px-4 py-2">
                                            {rec.recommendedPractices.length} practices
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                        {rec.recommendedPractices.map((practice) => (
                                            <Link key={practice.id} href={`/practices/${practice.id}`}>
                                                <Card className="h-full hover-lift cursor-pointer border-2 hover:border-primary/50 transition-all duration-300">
                                                    <CardContent className="pt-6 space-y-3">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <h3 className="font-semibold text-lg leading-tight">
                                                                {practice.title}
                                                            </h3>
                                                            <Badge variant="outline" className="shrink-0">
                                                                {getDifficultyStars(practice.difficulty)}
                                                            </Badge>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                                            {practice.description}
                                                        </p>
                                                        <div className="flex items-center justify-between text-sm">
                                                            <span className="text-muted-foreground">
                                                                ⏱️ {practice.duration} min
                                                            </span>
                                                            <span className="text-primary font-medium">
                                                                +{practice.xpReward} XP
                                                            </span>
                                                        </div>
                                                        <Button className="w-full" size="sm">
                                                            Start Practice
                                                            <ArrowRight className="w-4 h-4 ml-2" />
                                                        </Button>
                                                    </CardContent>
                                                </Card>
                                            </Link>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>

                {/* CTA */}
                <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-background">
                    <CardContent className="pt-6 text-center space-y-4">
                        <h3 className="text-xl font-semibold">Ready to Start?</h3>
                        <p className="text-muted-foreground">
                            Pick any practice above and begin your wellness journey today!
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
