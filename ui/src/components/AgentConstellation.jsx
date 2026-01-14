import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { generateMonologue } from '../utils/poeticSummaries';

/**
 * Agent Constellation - Right panel showing agents as drifting stars
 */
export default function AgentConstellation({ agents, onAgentClick }) {
    const canvasRef = useRef(null);
    const [hoveredAgent, setHoveredAgent] = useState(null);
    const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        if (!canvasRef.current || !agents || agents.length === 0) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;

        // Position agents in constellation
        const positions = agents.map((agent, i) => {
            // Simple circular layout for now
            const angle = (i / agents.length) * Math.PI * 2;
            const radius = Math.min(canvas.width, canvas.height) * 0.35;
            const x = canvas.width / 2 + Math.cos(angle) * radius;
            const y = canvas.height / 2 + Math.sin(angle) * radius;

            return {
                agent,
                x,
                y,
                brightness: Math.random() * 0.5 + 0.5, // Narrative importance
                flicker: Math.random() * 0.3, // Emotional instability
            };
        });

        let animationId;
        let time = 0;

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            time += 0.01;

            // Draw connections between ideologically similar agents
            ctx.strokeStyle = 'rgba(0, 243, 255, 0.1)';
            ctx.lineWidth = 1;

            for (let i = 0; i < positions.length; i++) {
                for (let j = i + 1; j < positions.length; j++) {
                    const dist = Math.hypot(
                        positions[i].x - positions[j].x,
                        positions[i].y - positions[j].y
                    );

                    if (dist < 150) {
                        ctx.beginPath();
                        ctx.moveTo(positions[i].x, positions[i].y);
                        ctx.lineTo(positions[j].x, positions[j].y);
                        ctx.stroke();
                    }
                }
            }

            // Draw agent stars
            positions.forEach((pos, i) => {
                const { agent, x, y, brightness, flicker } = pos;

                // Flicker effect for emotional instability
                const flickerValue = Math.sin(time * 10 + i) * flicker;
                const currentBrightness = brightness + flickerValue;

                // Color based on culture + faith
                const hue = (i / positions.length) * 360;
                const color = `hsl(${hue}, 70%, ${currentBrightness * 60}%)`;

                // Glow
                const gradient = ctx.createRadialGradient(x, y, 0, x, y, 15);
                gradient.addColorStop(0, color);
                gradient.addColorStop(1, 'transparent');
                ctx.fillStyle = gradient;
                ctx.fillRect(x - 15, y - 15, 30, 30);

                // Star
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(x, y, 3 * currentBrightness, 0, Math.PI * 2);
                ctx.fill();
            });

            animationId = requestAnimationFrame(animate);
        };

        animate();

        // Handle clicks
        const handleClick = (e) => {
            const rect = canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;

            positions.forEach(({ agent, x, y }) => {
                const dist = Math.hypot(clickX - x, clickY - y);
                if (dist < 20) {
                    onAgentClick && onAgentClick(agent);
                }
            });
        };

        const handleMouseMove = (e) => {
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            let found = null;
            positions.forEach(({ agent, x, y }) => {
                const dist = Math.hypot(mouseX - x, mouseY - y);
                if (dist < 20) {
                    found = agent;
                }
            });

            setHoveredAgent(found);
            setTooltipPos({ x: e.clientX, y: e.clientY });
        };

        canvas.addEventListener('click', handleClick);
        canvas.addEventListener('mousemove', handleMouseMove);

        return () => {
            cancelAnimationFrame(animationId);
            canvas.removeEventListener('click', handleClick);
            canvas.removeEventListener('mousemove', handleMouseMove);
        };
    }, [agents, onAgentClick]);

    return (
        <div style={{ position: 'relative', height: '400px' }}>
            <canvas
                ref={canvasRef}
                style={{
                    width: '100%',
                    height: '100%',
                    background: 'radial-gradient(circle at center, rgba(188, 19, 254, 0.05) 0%, transparent 70%)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                }}
            />

            {/* Hover Tooltip */}
            {hoveredAgent && (
                <div
                    style={{
                        position: 'fixed',
                        left: tooltipPos.x + 15,
                        top: tooltipPos.y + 15,
                        background: 'rgba(0, 0, 0, 0.95)',
                        border: '1px solid var(--neon-violet)',
                        padding: '12px 15px',
                        borderRadius: '4px',
                        fontFamily: 'var(--font-terminal)',
                        fontSize: '0.8rem',
                        color: 'var(--text-main)',
                        pointerEvents: 'none',
                        zIndex: 1000,
                        maxWidth: '280px',
                        boxShadow: '0 0 20px rgba(188, 19, 254, 0.3)',
                    }}
                >
                    <div style={{
                        color: 'var(--neon-violet)',
                        fontWeight: 'bold',
                        marginBottom: '6px',
                    }}>
                        {hoveredAgent.identity?.name || 'Unknown'}
                    </div>

                    <div style={{ fontSize: '0.75rem', marginBottom: '6px' }}>
                        <span style={{ color: 'var(--text-dim)' }}>Culture:</span>{' '}
                        <span style={{ color: 'var(--neon-cyan)' }}>
                            {hoveredAgent.identity?.culture || 'N/A'}
                        </span>
                    </div>

                    <div style={{ fontSize: '0.75rem', marginBottom: '8px' }}>
                        <span style={{ color: 'var(--text-dim)' }}>Faith:</span>{' '}
                        <span style={{ color: 'var(--neon-amber)' }}>
                            {hoveredAgent.identity?.faith || 'N/A'}
                        </span>
                    </div>

                    {/* Inner monologue */}
                    <div style={{
                        fontStyle: 'italic',
                        color: 'var(--neon-violet)',
                        opacity: 0.9,
                        borderTop: '1px solid rgba(188, 19, 254, 0.3)',
                        paddingTop: '6px',
                        fontSize: '0.75rem',
                    }}>
                        "{generateMonologue(hoveredAgent)}"
                    </div>

                    {/* Emotion meters */}
                    {hoveredAgent.emotional_state && (
                        <div style={{ marginTop: '8px' }}>
                            {Object.entries(hoveredAgent.emotional_state).slice(0, 3).map(([emotion, value]) => (
                                <div key={emotion} style={{ marginBottom: '4px' }}>
                                    <div style={{
                                        fontSize: '0.65rem',
                                        color: 'var(--text-dim)',
                                        textTransform: 'uppercase',
                                        marginBottom: '2px',
                                    }}>
                                        {emotion}
                                    </div>
                                    <div style={{
                                        height: '3px',
                                        background: 'rgba(255, 255, 255, 0.1)',
                                        borderRadius: '2px',
                                    }}>
                                        <div style={{
                                            width: `${value * 100}%`,
                                            height: '100%',
                                            background: 'var(--neon-violet)',
                                            borderRadius: '2px',
                                        }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <div style={{
                position: 'absolute',
                bottom: '10px',
                left: '10px',
                fontFamily: 'var(--font-terminal)',
                fontSize: '0.7rem',
                color: 'var(--text-dim)',
                background: 'rgba(0, 0, 0, 0.7)',
                padding: '6px 10px',
                borderRadius: '3px',
            }}>
                {agents?.length || 0} AGENTS TRACKED
            </div>
        </div>
    );
}
