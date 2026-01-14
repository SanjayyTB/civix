import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { getStatusColor } from '../utils/animations';
import { generatePoetic } from '../utils/poeticSummaries';

/**
 * Holographic Planet Component
 * Renders a 3D sphere with region-based coloring and effects
 */
function HolographicPlanet({ regions, onRegionClick }) {
    const meshRef = useRef();
    const materialRef = useRef();

    // Rotate the planet slowly
    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.y += 0.001;

            // Breathing effect
            const breathe = Math.sin(state.clock.elapsedTime * 0.5) * 0.02 + 1;
            meshRef.current.scale.set(breathe, breathe, breathe);
        }

        // Pulsing glow
        if (materialRef.current) {
            const glow = Math.sin(state.clock.elapsedTime * 2) * 0.3 + 0.7;
            materialRef.current.emissiveIntensity = glow;
        }
    });

    // Calculate average stability for overall planet color
    const avgStability = useMemo(() => {
        if (!regions || regions.length === 0) return 0.5;
        const sum = regions.reduce((acc, r) => acc + (r.stability || 0.5), 0);
        return sum / regions.length;
    }, [regions]);

    const planetColor = useMemo(() => {
        return getStatusColor(avgStability, 'stability');
    }, [avgStability]);

    return (
        <Sphere ref={meshRef} args={[2, 64, 64]} onClick={onRegionClick}>
            <meshStandardMaterial
                ref={materialRef}
                color={planetColor}
                emissive={planetColor}
                emissiveIntensity={0.5}
                roughness={0.7}
                metalness={0.3}
                wireframe={false}
            />
        </Sphere>
    );
}

/**
 * World Core Component - The Living Planet
 */
export default function WorldCore({ regions, onRegionClick }) {
    const [hoveredRegion, setHoveredRegion] = React.useState(null);
    const [tooltipPos, setTooltipPos] = React.useState({ x: 0, y: 0 });

    const handleMouseMove = (e) => {
        setTooltipPos({ x: e.clientX, y: e.clientY });
    };

    const handlePlanetClick = () => {
        // For now, just log - in full implementation would zoom to region
        if (regions && regions.length > 0) {
            const randomRegion = regions[Math.floor(Math.random() * regions.length)];
            onRegionClick && onRegionClick(randomRegion);
        }
    };

    return (
        <div
            style={{
                width: '100%',
                height: '400px',
                position: 'relative',
                borderRadius: '10px',
                overflow: 'hidden',
                background: 'radial-gradient(circle at center, rgba(0, 243, 255, 0.1) 0%, transparent 70%)',
            }}
            onMouseMove={handleMouseMove}
        >
            <Canvas
                camera={{ position: [0, 0, 6], fov: 50 }}
                style={{ background: 'transparent' }}
            >
                <ambientLight intensity={0.3} />
                <pointLight position={[10, 10, 10]} intensity={1} color="#00f3ff" />
                <pointLight position={[-10, -10, -10]} intensity={0.5} color="#bc13fe" />

                <HolographicPlanet
                    regions={regions}
                    onRegionClick={handlePlanetClick}
                />

                <OrbitControls
                    enableZoom={true}
                    enablePan={false}
                    minDistance={4}
                    maxDistance={10}
                    autoRotate={false}
                />
            </Canvas>

            {/* Whispered Tooltip */}
            {hoveredRegion && (
                <div
                    style={{
                        position: 'fixed',
                        left: tooltipPos.x + 15,
                        top: tooltipPos.y + 15,
                        background: 'rgba(0, 0, 0, 0.95)',
                        border: '1px solid var(--neon-cyan)',
                        padding: '10px 15px',
                        borderRadius: '4px',
                        fontFamily: 'var(--font-terminal)',
                        fontSize: '0.85rem',
                        color: 'var(--neon-cyan)',
                        pointerEvents: 'none',
                        zIndex: 1000,
                        maxWidth: '250px',
                        boxShadow: '0 0 20px rgba(0, 243, 255, 0.3)',
                    }}
                >
                    <div style={{ fontStyle: 'italic', opacity: 0.9 }}>
                        {generatePoetic(hoveredRegion)}
                    </div>
                </div>
            )}

            {/* Planet Info Overlay */}
            <div
                style={{
                    position: 'absolute',
                    bottom: '15px',
                    left: '15px',
                    background: 'rgba(0, 0, 0, 0.7)',
                    padding: '10px 15px',
                    borderLeft: '3px solid var(--neon-cyan)',
                    fontFamily: 'var(--font-terminal)',
                    fontSize: '0.8rem',
                    color: 'var(--text-dim)',
                }}
            >
                <div style={{ color: 'var(--neon-cyan)', marginBottom: '5px' }}>
                    PLANETARY STATUS
                </div>
                <div>
                    Regions: {regions?.length || 0} |
                    Avg Stability: {((regions?.reduce((acc, r) => acc + (r.stability || 0), 0) / (regions?.length || 1)) * 100).toFixed(0)}%
                </div>
            </div>
        </div>
    );
}
