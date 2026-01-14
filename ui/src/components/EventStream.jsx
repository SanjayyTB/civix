import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateEventPoetic } from '../utils/poeticSummaries';

/**
 * Event Stream - Vertical cascading timeline
 */
export default function EventStream({ narratives, globalEvents }) {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
        }}>
            {/* Global Events */}
            {globalEvents && globalEvents.length > 0 && (
                <div>
                    <div style={{
                        fontFamily: 'var(--font-terminal)',
                        fontSize: '0.8rem',
                        color: 'var(--text-dim)',
                        marginBottom: '10px',
                        letterSpacing: '2px',
                    }}>
                        GLOBAL EVENTS
                    </div>
                    <AnimatePresence>
                        {globalEvents.slice(0, 5).map((event, i) => (
                            <GlobalEventCard key={i} event={event} index={i} />
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Narrative Feed */}
            {narratives && narratives.length > 0 && (
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    <AnimatePresence>
                        {narratives.map((narrative, i) => (
                            <NarrativeEntry key={i} narrative={narrative} index={i} />
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}

/**
 * Global Event Card with type-specific animations
 */
function GlobalEventCard({ event, index }) {
    const eventType = event.type || 'emergent';
    const eventColors = {
        emergent: '#ffffff',
        media: '#00f3ff',
        government: '#ffb627',
        war: '#ff0055',
        divine: '#bc13fe',
    };

    const color = eventColors[eventType] || eventColors.emergent;

    // Different entry animations based on type
    const getAnimation = () => {
        switch (eventType) {
            case 'media':
                return {
                    initial: { opacity: 0, y: -20 },
                    animate: { opacity: 1, y: 0 },
                    exit: { opacity: 0, y: 20 },
                };
            case 'government':
                return {
                    initial: { opacity: 0, x: -50 },
                    animate: { opacity: 1, x: 0 },
                    exit: { opacity: 0, x: 50 },
                };
            case 'divine':
                return {
                    initial: { opacity: 0, y: -50, scale: 0.8 },
                    animate: { opacity: 1, y: 0, scale: 1 },
                    exit: { opacity: 0, scale: 0.8 },
                };
            case 'war':
                return {
                    initial: { opacity: 0, scale: 0.9 },
                    animate: {
                        opacity: 1,
                        scale: 1,
                        transition: { type: 'spring', stiffness: 300, damping: 20 }
                    },
                    exit: { opacity: 0 },
                };
            default:
                return {
                    initial: { opacity: 0, y: 10 },
                    animate: { opacity: 1, y: 0 },
                    exit: { opacity: 0 },
                };
        }
    };

    return (
        <motion.div
            {...getAnimation()}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            style={{
                padding: '12px',
                marginBottom: '10px',
                background: `linear-gradient(90deg, ${color}15, transparent)`,
                borderLeft: `3px solid ${color}`,
                fontFamily: 'var(--font-terminal)',
                fontSize: '0.85rem',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Timeline crack effect for wars */}
            {eventType === 'war' && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                    animation: 'glitch 0.3s infinite',
                }} />
            )}

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '5px',
            }}>
                <span style={{
                    color: color,
                    textTransform: 'uppercase',
                    fontSize: '0.7rem',
                    fontWeight: 'bold',
                    letterSpacing: '1px',
                }}>
                    [{eventType}]
                </span>
            </div>

            <div style={{ color: 'var(--text-main)', marginBottom: '5px' }}>
                {event.desc || event.name || 'Unknown Event'}
            </div>

            {/* Poetic interpretation */}
            <div style={{
                color: 'var(--text-dim)',
                fontSize: '0.75rem',
                fontStyle: 'italic',
                opacity: 0.8,
            }}>
                {generateEventPoetic(event)}
            </div>
        </motion.div>
    );
}

/**
 * Narrative Entry Component
 */
function NarrativeEntry({ narrative, index }) {
    const [timeStep, source, text] = narrative;
    const isCritical = text && text.includes('CRITICAL');

    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.3, delay: index * 0.02 }}
            className={`log-entry ${isCritical ? 'critical' : ''}`}
            style={{
                marginBottom: '8px',
            }}
        >
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                color: isCritical ? 'var(--neon-crimson)' : 'var(--neon-violet)',
                fontSize: '0.7em',
                marginBottom: '4px',
                fontFamily: 'var(--font-terminal)',
            }}>
                <span>{source}</span>
                <span>T-{timeStep}</span>
            </div>
            <div style={{
                color: isCritical ? 'var(--neon-crimson)' : 'var(--text-main)',
                opacity: 0.95,
                lineHeight: 1.4,
            }}>
                {text}
            </div>
        </motion.div>
    );
}
