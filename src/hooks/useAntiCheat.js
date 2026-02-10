import { useState, useEffect } from 'react';

export function useAntiCheat() {
    const [violationCount, setViolationCount] = useState(0);
    const [isTabActive, setIsTabActive] = useState(true);

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                setViolationCount(prev => prev + 1);
                setIsTabActive(false);
            } else {
                setIsTabActive(true);
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("blur", () => setViolationCount(prev => prev + 1)); // Also catch blur

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("blur", () => { });
        };
    }, []);

    const resetViolations = () => setViolationCount(0);

    return { violationCount, isTabActive, resetViolations };
}
