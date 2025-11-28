import { practices, Practice } from "@/lib/data/practices";

export interface QuizScores {
    "Physical Wellness": number;
    "Mental Wellness": number;
    "Emotional Wellness": number;
    "Social Wellness": number;
    "Work-Life Balance": number;
}

export interface PracticeRecommendation {
    category: string;
    score: number;
    recommendedPractices: Practice[];
}

/**
 * Analyzes quiz scores and recommends personalized practices
 * @param scores - User's quiz scores by category
 * @param userLevel - User's current difficulty level (1-3)
 * @returns Array of recommendations for weak areas
 */
export function getRecommendations(
    scores: QuizScores,
    userLevel: number = 1
): PracticeRecommendation[] {
    // Identify the 2-3 lowest-scoring categories
    const sortedCategories = Object.entries(scores)
        .sort(([, a], [, b]) => a - b)
        .slice(0, 3); // Take bottom 3 categories

    const recommendations: PracticeRecommendation[] = [];

    for (const [category, score] of sortedCategories) {
        // Filter practices by category and appropriate difficulty
        const categoryPractices = practices.filter(
            (p) => p.category === category && p.difficulty <= userLevel
        );

        // Prioritize beginner practices for very low scores
        const prioritizedPractices = score < 40
            ? categoryPractices.filter((p) => p.difficulty === 1)
            : categoryPractices;

        // Recommend 2-3 practices per weak category
        const recommended = prioritizedPractices.slice(0, 3);

        if (recommended.length > 0) {
            recommendations.push({
                category,
                score,
                recommendedPractices: recommended,
            });
        }
    }

    return recommendations;
}

/**
 * Get a specific practice by ID
 */
export function getPracticeById(id: string): Practice | undefined {
    return practices.find((p) => p.id === id);
}

/**
 * Get all practices for a specific category
 */
export function getPracticesByCategory(category: string): Practice[] {
    return practices.filter((p) => p.category === category);
}

/**
 * Get practices by difficulty level
 */
export function getPracticesByDifficulty(difficulty: 1 | 2 | 3): Practice[] {
    return practices.filter((p) => p.difficulty === difficulty);
}
