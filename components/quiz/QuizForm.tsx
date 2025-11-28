"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Loader2, ArrowRight, Sparkles, Check, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { wellnessRecommendations } from "@/lib/data/recommendations";

interface QuizData {
  [key: string]: string | number;
  reflection: string;
  toxicityScore: number;
}

const QUESTIONS = [
  // --- Physical Wellness ---
  {
    id: "sleep",
    category: "Physical Wellness",
    type: "mcq",
    question: "How did you sleep last night?",
    options: [
      { value: "very_good", label: "Very well (7-8+ hours)" },
      { value: "good", label: "Okay (6-7 hours)" },
      { value: "poor", label: "Not great (< 6 hours)" },
      { value: "very_poor", label: "Terrible (Insomnia/Restless)" },
    ],
  },
  {
    id: "energy",
    category: "Physical Wellness",
    type: "mcq",
    question: "How would you rate your energy levels right now?",
    options: [
      { value: "high", label: "High - Ready to take on the world! 🚀" },
      { value: "medium", label: "Medium - Getting by fine 🙂" },
      { value: "low", label: "Low - Need a nap 😴" },
      { value: "exhausted", label: "Exhausted - Running on fumes 😫" },
    ],
  },
  {
    id: "exercise",
    category: "Physical Wellness",
    type: "mcq",
    question: "Did you get any physical activity today?",
    options: [
      { value: "intense", label: "Yes, intense workout 🏋️" },
      { value: "moderate", label: "Yes, moderate activity (walk, etc.) 🚶" },
      { value: "light", label: "A little bit" },
      { value: "none", label: "No, mostly sedentary" },
    ],
  },
  {
    id: "diet",
    category: "Physical Wellness",
    type: "mcq",
    question: "How was your nutrition today?",
    options: [
      { value: "healthy", label: "Healthy & Balanced 🥗" },
      { value: "okay", label: "Okay, but could be better" },
      { value: "unhealthy", label: "Not great (Junk food/Skipped meals) 🍔" },
    ],
  },
  {
    id: "hydration",
    category: "Physical Wellness",
    type: "mcq",
    question: "Did you drink enough water today?",
    options: [
      { value: "yes", label: "Yes, plenty! 💧" },
      { value: "some", label: "Some, but maybe not enough" },
      { value: "no", label: "No, I'm thirsty right now" },
    ],
  },

  // --- Mental Wellness ---
  {
    id: "mood",
    category: "Mental Wellness",
    type: "mcq",
    question: "How would you describe your overall mood?",
    options: [
      { value: "happy", label: "Happy & Content 😄" },
      { value: "calm", label: "Calm & Peaceful 😌" },
      { value: "stressed", label: "Stressed / Anxious 😰" },
      { value: "sad", label: "Sad / Down 😢" },
    ],
  },
  {
    id: "stress",
    category: "Mental Wellness",
    type: "mcq",
    question: "How are your stress levels?",
    options: [
      { value: "low", label: "Low - Feeling chill" },
      { value: "manageable", label: "Manageable" },
      { value: "high", label: "High - Feeling overwhelmed" },
      { value: "extreme", label: "Extreme - Can't cope" },
    ],
  },
  {
    id: "anxiety",
    category: "Mental Wellness",
    type: "mcq",
    question: "Are you feeling anxious about anything?",
    options: [
      { value: "no", label: "No, feeling secure" },
      { value: "little", label: "A little bit" },
      { value: "yes", label: "Yes, significantly" },
    ],
  },
  {
    id: "optimism",
    category: "Mental Wellness",
    type: "mcq",
    question: "How optimistic do you feel about the week ahead?",
    options: [
      { value: "very", label: "Very optimistic 🌟" },
      { value: "somewhat", label: "Somewhat optimistic" },
      { value: "neutral", label: "Neutral" },
      { value: "pessimistic", label: "Pessimistic" },
    ],
  },
  {
    id: "focus",
    category: "Mental Wellness",
    type: "mcq",
    question: "How was your ability to focus today?",
    options: [
      { value: "sharp", label: "Razor sharp 🧠" },
      { value: "good", label: "Good" },
      { value: "distracted", label: "Distracted" },
      { value: "foggy", label: "Brain fog ☁️" },
    ],
  },

  // --- Professional Wellness ---
  {
    id: "workload",
    category: "Professional Wellness",
    type: "mcq",
    question: "How would you rate your workload?",
    options: [
      { value: "light", label: "Light" },
      { value: "balanced", label: "Balanced" },
      { value: "heavy", label: "Heavy but manageable" },
      { value: "overwhelming", label: "Overwhelming" },
    ],
  },
  {
    id: "satisfaction",
    category: "Professional Wellness",
    type: "mcq",
    question: "Did you feel a sense of accomplishment today?",
    options: [
      { value: "yes", label: "Yes, definitely! 🎉" },
      { value: "somewhat", label: "Somewhat" },
      { value: "no", label: "No, felt unproductive" },
    ],
  },
  {
    id: "support",
    category: "Professional Wellness",
    type: "mcq",
    question: "Do you feel supported by your team/manager?",
    options: [
      { value: "yes", label: "Yes, fully supported" },
      { value: "mostly", label: "Mostly" },
      { value: "no", label: "No, feel isolated at work" },
    ],
  },
  {
    id: "clarity",
    category: "Professional Wellness",
    type: "mcq",
    question: "Are you clear on your current tasks and goals?",
    options: [
      { value: "clear", label: "Crystal clear" },
      { value: "mostly", label: "Mostly clear" },
      { value: "confused", label: "Confused / Unsure" },
    ],
  },
  {
    id: "work_life_balance",
    category: "Professional Wellness",
    type: "mcq",
    question: "How is your work-life balance today?",
    options: [
      { value: "good", label: "Good balance" },
      { value: "okay", label: "Okay" },
      { value: "poor", label: "Poor - Work took over" },
    ],
  },

  // --- Social Wellness ---
  {
    id: "social_interaction",
    category: "Social Wellness",
    type: "mcq",
    question: "How much did you interact with others today?",
    options: [
      { value: "lot", label: "A lot - Social butterfly 🦋" },
      { value: "some", label: "Some - Balanced interactions 👥" },
      { value: "little", label: "A little - Mostly kept to myself 🧘" },
      { value: "none", label: "None - Total isolation 🔒" },
    ],
  },
  {
    id: "loneliness",
    category: "Social Wellness",
    type: "mcq",
    question: "Did you feel lonely today?",
    options: [
      { value: "no", label: "No, felt connected" },
      { value: "little", label: "A little bit" },
      { value: "yes", label: "Yes, felt very lonely" },
    ],
  },
  {
    id: "connection",
    category: "Social Wellness",
    type: "mcq",
    question: "Did you have a meaningful conversation today?",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
  },
  {
    id: "social_energy",
    category: "Social Wellness",
    type: "mcq",
    question: "Do you feel like socializing right now?",
    options: [
      { value: "yes", label: "Yes, let's hang out!" },
      { value: "maybe", label: "Maybe a little" },
      { value: "no", label: "No, need alone time" },
    ],
  },

  // --- Reflection ---
  {
    id: "reflection",
    category: "Reflection",
    type: "text",
    question: "What's on your mind right now?",
    placeholder: "Share your thoughts, worries, or wins...",
  },
];

export function QuizForm() {
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingToxicity, setIsCheckingToxicity] = useState(false);
  const [toxicityWarning, setToxicityWarning] = useState<string | null>(null);

  const [data, setData] = useState<QuizData>({
    reflection: "",
    toxicityScore: 0,
  });

  const currentQuestion = QUESTIONS[step];
  const isLastQuestion = step === QUESTIONS.length - 1;

  const handleNext = async () => {
    if (currentQuestion.type === "text" && data.reflection) {
      // Check toxicity before proceeding
      setIsCheckingToxicity(true);
      setToxicityWarning(null);
      try {
        const res = await fetch("/api/toxicity", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: data.reflection }),
        });
        const analysis = await res.json();

        if (analysis.isToxic) {
          setToxicityWarning(analysis.reason || "This content seems negative. Are you sure you want to submit?");
          setData(prev => ({ ...prev, toxicityScore: analysis.score }));
          // Don't block, just warn. If they click next again, we could allow it or block.
          // For now, let's just save the score and proceed.
        } else {
          setData(prev => ({ ...prev, toxicityScore: analysis.score }));
        }
      } catch (error) {
        console.error("Toxicity check failed", error);
      } finally {
        setIsCheckingToxicity(false);
      }
    }
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/email/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to send report");
      }

      toast.success("Report sent to HR successfully!");
      setStep(QUESTIONS.length + 1); // Success step
    } catch (error) {
      console.error(error);
      toast.error("Failed to send report. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    if (!currentQuestion) return false;
    if (currentQuestion.type === "mcq") {
      return !!(data as any)[currentQuestion.id];
    }
    if (currentQuestion.type === "text") {
      return !!(data as any)[currentQuestion.id];
    }
    return true;
  };

  if (step === QUESTIONS.length + 1) {
    // Calculate scores to find lowest categories
    const scores: Record<string, number> = {
      "Physical Wellness": 0,
      "Mental Wellness": 0,
      "Professional Wellness": 0,
      "Social Wellness": 0
    };

    // Simple scoring mapping
    const valueMap: Record<string, number> = {
      // Physical
      very_good: 4, good: 3, poor: 2, very_poor: 1,
      high: 4, medium: 3, low: 2, exhausted: 1,
      intense: 4, moderate: 3, light: 2, none: 1,
      healthy: 4, okay: 2, unhealthy: 1,
      yes: 4, some: 2, no: 1,
      // Mental
      happy: 4, calm: 3, stressed: 2, sad: 1,
      manageable: 3, extreme: 1,
      little: 3, significantly: 1,
      very: 4, somewhat: 3, neutral: 2, pessimistic: 1,
      sharp: 4, distracted: 2, foggy: 1,
      // Professional
      balanced: 4, heavy: 2, overwhelming: 1,
      mostly: 3, confused: 1,
      // Social
      lot: 4,
      maybe: 2
    };

    QUESTIONS.forEach(q => {
      if (q.category && q.type === 'mcq') {
        const val = (data as any)[q.id];
        const score = valueMap[val] || (val === 'yes' ? 4 : val === 'no' ? 1 : 2);
        if (scores[q.category]) {
          scores[q.category] += score;
        } else {
          scores[q.category] = score;
        }
      }
    });

    // Find lowest 2 categories
    const lowestCategories = Object.entries(scores)
      .sort(([, a], [, b]) => a - b)
      .slice(0, 2)
      .map(([cat]) => cat);

    return (
      <div className="w-full max-w-2xl mx-auto p-4 relative z-10">
        <Card className="w-full bg-card/50 backdrop-blur-xl border-primary/10 shadow-2xl">
          <CardContent className="pt-6 flex flex-col items-center text-center py-8 space-y-6">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-semibold">All Done!</h3>
              <p className="text-muted-foreground">
                Your daily check-in has been submitted successfully.
              </p>
            </div>

            <div className="w-full text-left space-y-4 mt-8">
              <h4 className="text-lg font-semibold border-b pb-2">Recommended Actions for You</h4>
              <div className="grid gap-4 md:grid-cols-2">
                {lowestCategories.map(cat => {
                  const rec = wellnessRecommendations[cat];
                  if (!rec) return null;
                  return (
                    <div key={cat} className="bg-secondary/10 p-4 rounded-lg space-y-2">
                      <h5 className="font-medium text-primary">{rec.title}</h5>
                      <p className="text-sm text-muted-foreground">{rec.description}</p>
                      <ul className="text-sm space-y-1 list-disc list-inside">
                        {rec.actionItems.slice(0, 2).map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3 w-full">
              <Button
                onClick={() => {
                  // Store scores in localStorage for practice recommendations
                  localStorage.setItem('quizScores', JSON.stringify(scores));
                  window.location.href = '/practices';
                }}
                className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Start Your Practice Journey
              </Button>
              <Button
                onClick={() => {
                  setStep(0);
                  setData({ reflection: "", toxicityScore: 0 });
                }}
                variant="outline"
                className="flex-1"
              >
                Start New Check-in
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto p-4 relative z-10">
      <Card className="w-full bg-card/50 backdrop-blur-xl border-primary/10 shadow-2xl overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />

        <CardHeader className="text-center pb-2">
          <div className="text-sm font-medium text-primary mb-2 uppercase tracking-wider">
            {currentQuestion?.category}
          </div>
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Daily Check-in
          </CardTitle>
          <CardDescription>
            Question {step + 1} of {QUESTIONS.length}
          </CardDescription>
          {/* Progress Bar */}
          <div className="w-full h-1 bg-secondary/30 rounded-full mt-4 overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </CardHeader>

        <CardContent className="pt-6 min-h-[300px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {currentQuestion && (
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <Label className="text-xl font-medium block text-center">
                    {currentQuestion.question}
                  </Label>

                  {currentQuestion.type === "mcq" && (
                    <RadioGroup
                      value={(data as any)[currentQuestion.id]}
                      onValueChange={(val) => setData({ ...data, [currentQuestion.id]: val })}
                      className="space-y-3"
                    >
                      {currentQuestion.options?.map((option) => (
                        <div key={option.value} className="flex items-center space-x-2">
                          <RadioGroupItem value={option.value} id={option.value} />
                          <Label htmlFor={option.value} className="text-base cursor-pointer font-normal">
                            {option.label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}

                  {currentQuestion.type === "text" && (
                    <div className="space-y-2">
                      <Textarea
                        placeholder={currentQuestion.placeholder}
                        value={(data as any)[currentQuestion.id]}
                        onChange={(e) => setData({ ...data, [currentQuestion.id]: e.target.value })}
                        className="min-h-[150px] bg-background/50 focus:bg-background transition-colors resize-none text-lg p-4"
                      />
                      {toxicityWarning && (
                        <div className="flex items-center gap-2 text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-md text-sm">
                          <AlertTriangle className="w-4 h-4" />
                          <span>{toxicityWarning}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {!currentQuestion && step === QUESTIONS.length && (
              <motion.div
                key="summary"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <h3 className="text-xl font-semibold text-center">Ready to Submit?</h3>
                <div className="space-y-4 bg-secondary/10 p-4 rounded-lg text-center">
                  <p className="text-muted-foreground">
                    You've answered all {QUESTIONS.length} questions.
                  </p>
                  <p className="text-sm">
                    Your report will be sent to HR with a detailed breakdown of your wellness metrics.
                  </p>
                  {data.toxicityScore > 50 && (
                    <div className="flex items-center justify-center gap-2 text-red-500 text-sm font-medium">
                      <AlertTriangle className="w-4 h-4" />
                      <span>High negativity detected ({data.toxicityScore}%)</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>

        <CardFooter className="flex justify-between pt-4 border-t border-primary/5">
          <Button
            variant="ghost"
            onClick={handleBack}
            disabled={step === 0 || isSubmitting}
            className="hover:bg-primary/10"
          >
            Back
          </Button>

          {step < QUESTIONS.length ? (
            <Button
              onClick={handleNext}
              disabled={!canProceed() || isCheckingToxicity}
              className="bg-primary hover:bg-primary/90 text-primary-foreground group"
            >
              {isCheckingToxicity ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <>
                  Next
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              {isSubmitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Submit Check-in
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
