import { useEffect, useState } from 'react';

/**
 * Custom hook to sync UI animations with simulation tick
 * Returns a 0-1 pulse value that cycles with the simulation
 */
export const useSimulationPulse = (timeStep, cycleLength = 10) => {
    const [pulse, setPulse] = useState(0);

    useEffect(() => {
        // Calculate pulse phase based on time step
        const phase = (timeStep % cycleLength) / cycleLength;
        setPulse(phase);
    }, [timeStep, cycleLength]);

    return pulse;
};

/**
 * Hook for continuous animation frame updates
 */
export const useAnimationFrame = (callback) => {
    useEffect(() => {
        let frameId;
        let lastTime = Date.now();

        const animate = () => {
            const currentTime = Date.now();
            const deltaTime = currentTime - lastTime;
            lastTime = currentTime;

            callback(currentTime, deltaTime);
            frameId = requestAnimationFrame(animate);
        };

        frameId = requestAnimationFrame(animate);

        return () => {
            if (frameId) {
                cancelAnimationFrame(frameId);
            }
        };
    }, [callback]);
};
