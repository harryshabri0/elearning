export const aiService = {
    // 1. Analyze Difficulty based on text length and complexity (Mock)
    analyzeDifficulty: (text) => {
        if (!text) return "Unknown";
        const length = text.length;
        if (length < 50) return "Easy";
        if (length < 200) return "Medium";
        return "Hard";
    },

    // 2. Generate Auto-Feedback based on score
    generateFeedback: (score) => {
        const numericScore = Number(score);
        if (numericScore >= 90) return "🤖 AI: Outstanding work! Logic flows perfectly.";
        if (numericScore >= 75) return "🤖 AI: Good job! Just a few minor edge cases to fix.";
        if (numericScore >= 50) return "🤖 AI: Decent effort. Review the core concepts again.";
        return "🤖 AI: Needs significant improvement. Please visit the Remedial section.";
    },

    // 3. Recommend Materials based on user level (Mock)
    recommendMaterials: (userLevel, materials) => {
        // Return random subset for demo
        return materials.slice(0, 2);
    }
};
