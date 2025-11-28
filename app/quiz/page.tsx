"use client";

import { QuizForm } from "@/components/quiz/QuizForm";
import { Ripple } from "@/components/ui/ripple";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/contexts/session-context";

export default function QuizPage() {
    const router = useRouter();
    const { isAuthenticated, loading } = useSession();

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            router.push("/login");
        }
    }, [isAuthenticated, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="flex flex-col min-h-screen overflow-hidden relative">
            {/* Background Elements */}
            <div className="absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute w-[500px] h-[500px] rounded-full blur-3xl top-0 -left-20 bg-gradient-to-r from-primary/20 to-transparent opacity-60 animate-pulse" />
                <div className="absolute w-[400px] h-[400px] rounded-full bg-secondary/10 blur-3xl bottom-0 right-0 animate-pulse delay-700" />
                <div className="absolute inset-0 bg-background/80 backdrop-blur-3xl" />
            </div>
            <Ripple className="opacity-30" />

            <div className="container mx-auto py-20 relative z-10">
                <div className="text-center mb-12 space-y-4">
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary via-primary/90 to-secondary bg-clip-text text-transparent">
                        Daily Mood Check-in
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Take a moment to reflect on your day. Your insights help us support you better.
                    </p>
                </div>
                <QuizForm />
            </div>
        </div>
    );
}
