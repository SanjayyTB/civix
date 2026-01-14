// Animation utilities for Cyber-Oracle interface

/**
 * Sync element pulse with simulation tick
 */
export const pulseWithTick = (timeStep) => {
    const phase = (timeStep % 10) / 10; // 0-1 cycle every 10 steps
    return phase;
};

/**
 * Breathing effect - subtle scale and opacity oscillation
 */
export const breatheEffect = (timestamp, duration = 6000) => {
    const phase = (timestamp % duration) / duration;
    const value = Math.sin(phase * Math.PI * 2) * 0.5 + 0.5; // 0-1
    return {
        scale: 1 + value * 0.02, // 1.0 to 1.02
        opacity: 0.8 + value * 0.2, // 0.8 to 1.0
    };
};

/**
 * Ripple effect from origin point
 */
export const rippleFrom = (origin, elements, duration = 1000) => {
    elements.forEach((el, index) => {
        const delay = index * 50;
        setTimeout(() => {
            el.style.animation = `ripple ${duration}ms ease-out`;
            setTimeout(() => {
                el.style.animation = '';
            }, duration);
        }, delay);
    });
};

/**
 * Glitch text generator - creates corrupted glyph versions
 */
export const glitchText = (text) => {
    const glitchChars = '▓▒░█▄▀■□▪▫';
    const shouldGlitch = Math.random() > 0.7;

    if (!shouldGlitch) return text;

    return text
        .split('')
        .map((char) => {
            if (Math.random() > 0.9) {
                return glitchChars[Math.floor(Math.random() * glitchChars.length)];
            }
            return char;
        })
        .join('');
};

/**
 * Smooth transition helper - ensures nothing snaps
 */
export const smoothTransition = (element, property, from, to, duration = 300) => {
    return new Promise((resolve) => {
        element.style.transition = `${property} ${duration}ms cubic-bezier(0.25, 0.8, 0.25, 1)`;
        element.style[property] = to;

        setTimeout(() => {
            resolve();
        }, duration);
    });
};

/**
 * Calculate color based on value (for region glow)
 */
export const getStatusColor = (value, type = 'stability') => {
    if (type === 'stability') {
        if (value > 0.7) return '#00ff88'; // High stability - green
        if (value > 0.4) return '#00f3ff'; // Medium - cyan
        if (value > 0.2) return '#ffb627'; // Low - amber
        return '#ff0055'; // Critical - crimson
    }

    if (type === 'resources') {
        if (value > 0.6) return '#00f3ff'; // Abundant - cyan
        if (value > 0.3) return '#ffb627'; // Moderate - amber
        return '#ff0055'; // Scarce - crimson
    }

    if (type === 'ideology') {
        // Map ideology to color spectrum
        return `hsl(${value * 360}, 70%, 60%)`;
    }

    return '#00f3ff';
};

/**
 * Create particle effect
 */
export const createParticles = (canvas, count, color) => {
    const ctx = canvas.getContext('2d');
    const particles = [];

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            radius: Math.random() * 2 + 1,
            opacity: Math.random(),
        });
    }

    return {
        particles,
        animate: () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;

                // Wrap around edges
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                ctx.fillStyle = `${color}${Math.floor(p.opacity * 255).toString(16).padStart(2, '0')}`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
            });
        },
    };
};

/**
 * Heartbeat waveform generator
 */
export const generateHeartbeat = (value, width = 100, height = 20) => {
    const points = [];
    const segments = 50;
    const amplitude = height * value;

    for (let i = 0; i < segments; i++) {
        const x = (i / segments) * width;
        const phase = (i / segments) * Math.PI * 4;
        const y = height / 2 + Math.sin(phase) * amplitude * (1 - i / segments);
        points.push(`${x},${y}`);
    }

    return points.join(' ');
};

/**
 * Crisis ripple effect
 */
export const crisisRipple = (element) => {
    const ripple = document.createElement('div');
    ripple.style.position = 'absolute';
    ripple.style.inset = '0';
    ripple.style.border = '2px solid #ff0055';
    ripple.style.borderRadius = '50%';
    ripple.style.pointerEvents = 'none';
    ripple.style.animation = 'ripple 1s ease-out';

    element.style.position = 'relative';
    element.appendChild(ripple);

    setTimeout(() => {
        ripple.remove();
    }, 1000);
};
