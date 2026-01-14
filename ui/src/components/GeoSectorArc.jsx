import React, { useRef, useEffect } from 'react';
import { createParticles, getStatusColor } from '../utils/animations';
import { generatePoetic } from '../utils/poeticSummaries';

/**
 * Geo-Sector Arc - Left panel with region cards as "neural slabs"
 */
export default function GeoSectorArc({ regions }) {
    return (
        <div>
            {regions && regions.map((region) => (
                <RegionCard key={region.name} region={region} />
            ))}
        </div>
    );
}

/**
 * Individual Region Card Component
 */
function RegionCard({ region }) {
    const canvasRef = useRef(null);
    const [isHovered, setIsHovered] = React.useState(false);
    const [particleSystem, setParticleSystem] = React.useState(null);

    // Initialize particle system for population visualization
    useEffect(() => {
        if (canvasRef.current && !particleSystem) {
            const canvas = canvasRef.current;
            canvas.width = 100;
            canvas.height = 30;

            const count = Math.floor((region.population / 1000) * 20); // Scale particles to population
            const system = createParticles(canvas, count, '#00f3ff');
            setParticleSystem(system);
        }
    }, [region.population, particleSystem]);

    // Animate particles
    useEffect(() => {
        if (!particleSystem) return;

        let animationId;
        const animate = () => {
            particleSystem.animate();
            animationId = requestAnimationFrame(animate);
        };

        animationId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationId);
    }, [particleSystem]);

    const stabilityColor = getStatusColor(region.stability, 'stability');
    const isUnstable = region.stability < 0.4;
    const isCritical = region.stability < 0.2;

    // Determine if resources are leaking
    const hasResourceLeak = region.resources &&
        Object.values(region.resources).some(val => val < 0.3);

    return (
        <div
            className={`hex-card ${isCritical ? 'revolution-shake' : ''}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
                marginBottom: '15px',
                filter: isUnstable ? 'hue-rotate(15deg)' : 'none',
            }}
        >
            {/* Region Name - Corrupted Glyph Style */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '12px',
                alignItems: 'center',
            }}>
                <strong style={{
                    color: stabilityColor,
                    fontFamily: 'var(--font-glitch)',
                    fontSize: '1.1rem',
                    letterSpacing: '2px',
                    textShadow: `0 0 10px ${stabilityColor}`,
                }}>
                    {region.name.toUpperCase()}
                </strong>
                <div style={{
                    fontSize: '0.75rem',
                    color: stabilityColor,
                    fontFamily: 'var(--font-terminal)',
                    padding: '2px 8px',
                    border: `1px solid ${stabilityColor}`,
                    borderRadius: '3px',
                }}>
                    STB: {(region.stability * 100).toFixed(0)}%
                </div>
            </div>

            {/* Population Particles */}
            <div style={{ marginBottom: '10px' }}>
                <div style={{
                    fontSize: '0.7rem',
                    color: 'var(--text-dim)',
                    marginBottom: '4px',
                    fontFamily: 'var(--font-terminal)',
                }}>
                    POPULATION: {region.population?.toLocaleString() || 'N/A'}
                </div>
                <canvas
                    ref={canvasRef}
                    style={{
                        width: '100%',
                        height: '30px',
                        background: 'rgba(0, 0, 0, 0.3)',
                        borderRadius: '3px',
                    }}
                />
            </div>

            {/* Wealth - Flowing Energy */}
            <div className="stat-row" style={{ marginBottom: '8px' }}>
                <span>WEALTH</span>
                <span className="stat-val" style={{ color: 'var(--neon-amber)' }}>
                    ${(region.wealth || 0).toFixed(1)}k
                </span>
            </div>
            <div style={{
                height: '4px',
                background: 'rgba(255, 182, 39, 0.2)',
                borderRadius: '2px',
                overflow: 'hidden',
                marginBottom: '12px',
            }}>
                <div style={{
                    width: `${Math.min((region.wealth / 100) * 100, 100)}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--neon-amber), var(--neon-cyan))',
                    boxShadow: '0 0 10px var(--neon-amber)',
                    animation: 'shimmer 2s linear infinite',
                }} />
            </div>

            {/* Stability Heartbeat */}
            <div style={{ marginBottom: '12px' }}>
                <div style={{
                    fontSize: '0.7rem',
                    color: 'var(--text-dim)',
                    marginBottom: '4px',
                    fontFamily: 'var(--font-terminal)',
                }}>
                    STABILITY WAVEFORM
                </div>
                <div style={{
                    height: '30px',
                    background: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '3px',
                    position: 'relative',
                    overflow: 'hidden',
                }}>
                    <svg width="100%" height="30" style={{ position: 'absolute' }}>
                        <polyline
                            points={generateWaveform(region.stability)}
                            fill="none"
                            stroke={stabilityColor}
                            strokeWidth="2"
                            style={{
                                filter: `drop-shadow(0 0 5px ${stabilityColor})`,
                                animation: 'pulse 2s ease-in-out infinite',
                            }}
                        />
                    </svg>
                </div>
            </div>

            {/* Resource Bars */}
            {region.resources && (
                <div>
                    <div style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-dim)',
                        marginBottom: '6px',
                        fontFamily: 'var(--font-terminal)',
                    }}>
                        RESOURCES
                    </div>
                    {Object.entries(region.resources).map(([name, val]) => {
                        const isLeaking = val < 0.3;
                        const resourceColor = getStatusColor(val, 'resources');

                        return (
                            <div key={name} style={{ marginBottom: '6px' }}>
                                <div className="stat-row" style={{ fontSize: '0.75rem' }}>
                                    <span style={{ textTransform: 'uppercase' }}>{name}</span>
                                    <span style={{ color: resourceColor }}>
                                        {(val * 100).toFixed(0)}%
                                    </span>
                                </div>
                                <div
                                    className={isLeaking ? 'resource-leak' : ''}
                                    style={{
                                        background: 'rgba(255, 255, 255, 0.1)',
                                        height: '4px',
                                        marginTop: '2px',
                                        borderRadius: '2px',
                                        overflow: isLeaking ? 'visible' : 'hidden',
                                    }}
                                >
                                    <div style={{
                                        width: `${val * 100}%`,
                                        height: '100%',
                                        background: resourceColor,
                                        boxShadow: `0 0 8px ${resourceColor}`,
                                        transition: 'width 0.5s ease',
                                    }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Poetic Summary on Hover */}
            {isHovered && (
                <div style={{
                    marginTop: '12px',
                    padding: '8px',
                    background: 'rgba(0, 243, 255, 0.05)',
                    borderLeft: '2px solid var(--neon-cyan)',
                    fontStyle: 'italic',
                    fontSize: '0.8rem',
                    color: 'var(--neon-cyan)',
                    animation: 'fadeIn 0.3s ease',
                }}>
                    "{generatePoetic(region)}"
                </div>
            )}
        </div>
    );
}

/**
 * Generate waveform points for stability visualization
 */
function generateWaveform(stability) {
    const points = [];
    const width = 100;
    const height = 30;
    const segments = 40;
    const amplitude = height * 0.3 * stability;

    for (let i = 0; i < segments; i++) {
        const x = (i / segments) * width;
        const phase = (i / segments) * Math.PI * 6;
        const y = height / 2 + Math.sin(phase) * amplitude;
        points.push(`${x},${y}`);
    }

    return points.join(' ');
}
