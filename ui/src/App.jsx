import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Globe, MessageSquare, Shield, Zap, History } from 'lucide-react';
import WorldCore from './components/WorldCore';
import GeoSectorArc from './components/GeoSectorArc';
import EventStream from './components/EventStream';
import AgentConstellation from './components/AgentConstellation';
import { useSimulationPulse } from './hooks/useSimulationPulse';
import './App.css';

console.log("App.jsx CYBER-ORACLE VERSION LOADED - v3.0");

function App() {
  const [worldState, setWorldState] = useState(null);
  const [narratives, setNarratives] = useState([]);
  const [agents, setAgents] = useState([]);
  const [intervention, setIntervention] = useState("");
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [chatMessage, setChatMessage] = useState("");
  const [chatResponse, setChatResponse] = useState("");
  const [isChatting, setIsChatting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [stateRes, narrRes, agentsRes] = await Promise.all([
          axios.get('http://localhost:8000/state/latest'),
          axios.get('http://localhost:8000/narratives?limit=15'),
          axios.get('http://localhost:8000/agents')
        ]);
        setWorldState(stateRes.data);
        setNarratives(narrRes.data || []);
        setAgents(agentsRes.data || []);
      } catch (err) {
        console.error("Failed to fetch simulation data", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleIntervene = async () => {
    if (!intervention) return;
    try {
      await axios.post('http://localhost:8000/intervene', { prompt: intervention });
      setIntervention("");

      // Screen inhale effect
      const layout = document.querySelector('.layout');
      if (layout) {
        layout.style.transform = 'scale(0.98)';
        layout.style.opacity = '0.8';
        setTimeout(() => {
          layout.style.transform = 'scale(1)';
          layout.style.opacity = '1';
        }, 500);
      }
    } catch (err) {
      console.error("Intervention failed", err);
    }
  };

  const handleChat = async () => {
    if (!chatMessage || !selectedAgent) return;
    setIsChatting(true);
    try {
      const res = await axios.post(`http://localhost:8000/agent/${selectedAgent.id}/chat`, { message: chatMessage });
      setChatResponse(res.data.response);
      setChatMessage("");
    } catch (err) {
      console.error("Chat failed", err);
      setChatResponse("Silence. Only the wind answers.");
    }
    setIsChatting(false);
  };

  // Get simulation pulse for synchronized animations
  const pulse = useSimulationPulse(worldState?.time_step || 0);

  // CRITICAL: Return early if data isn't ready
  if (!worldState || !worldState.regions || worldState.regions.length === 0) {
    return (
      <div className="layout" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
        <div className="glitch-text" data-text="INITIALIZING...">INITIALIZING...</div>
        <div style={{ marginTop: '20px', color: 'var(--neon-cyan)', fontFamily: 'var(--font-terminal)' }}>
          Establishing Uplink to Simulation Core...
        </div>
        {!worldState && <div style={{ marginTop: '10px', color: 'var(--text-dim)' }}>Waiting for signal...</div>}
      </div>
    );
  }

  // Safe extraction of data AFTER validation
  const regions = worldState.regions || [];
  const technologies = worldState.technologies || {};
  const globalEvents = worldState.global_events || [];
  const conflictLevel = worldState.global_conflict_level || 0;
  const timeStep = worldState.time_step || 0;

  const discoveredTechs = Object.entries(technologies)
    .filter(([_, t]) => t && t.discovered)
    .map(([name, _]) => name);

  return (
    <div className="layout">
      {/* === ORACLE HEADER (Global Awareness Halo) === */}
      <header className="header">
        <div className="glitch-text" data-text="CIV_ORACLE::NEXUS">CIV_ORACLE::NEXUS</div>
        <div style={{ display: 'flex', gap: '25px', alignItems: 'center' }}>
          <div className="stat-row" style={{ gap: '12px', fontSize: '0.9rem' }}>
            <Shield size={18} color="var(--neon-violet)" />
            <span style={{
              color: conflictLevel > 0.6 ? 'var(--danger)' : 'var(--neon-cyan)',
              fontFamily: 'var(--font-terminal)',
            }}>
              CONFLICT: {(conflictLevel * 100).toFixed(0)}%
            </span>
          </div>
          <div className="step-counter">STEP {timeStep}</div>
        </div>
      </header>

      {/* === GEO-SECTORS (Left Arc) === */}
      <aside className="panel-left">
        <div className="section-header">
          <Globe size={18} />
          GEO-SECTORS
        </div>

        <GeoSectorArc regions={regions} />

        <div className="section-header" style={{ marginTop: '25px' }}>
          <Zap size={18} />
          TECH-TREE
        </div>
        <div className="hex-card">
          {discoveredTechs.length > 0 ? (
            discoveredTechs.map(t => (
              <div key={t} style={{
                color: 'var(--neon-amber)',
                fontSize: '0.85rem',
                fontFamily: 'var(--font-terminal)',
                marginBottom: '4px',
              }}>
                // {t}
              </div>
            ))
          ) : (
            <div style={{ color: 'var(--text-dim)', fontStyle: 'italic' }}>
              Scanning for breakthroughs...
            </div>
          )}
        </div>
      </aside>

      {/* === WORLD CORE (Center) === */}
      <main className="main-view">
        <div className="section-header">
          <Globe size={18} />
          PLANETARY OVERVIEW
        </div>

        <WorldCore
          regions={regions}
          onRegionClick={(region) => console.log('Region clicked:', region)}
        />

        <div className="section-header" style={{ marginTop: '25px' }}>
          <Shield size={18} />
          STRATEGIC RESOURCES
        </div>
        <div className="resource-grid">
          {regions.map(region => (
            <div key={`${region.name}-res`} className="hex-card">
              <h4 style={{
                margin: '0 0 12px 0',
                color: 'var(--text-main)',
                fontFamily: 'var(--font-glitch)',
                fontSize: '0.95rem',
                letterSpacing: '2px',
              }}>
                {region.name.toUpperCase()}
              </h4>
              {Object.entries(region.resources || {}).map(([name, val]) => (
                <div key={name} style={{ marginBottom: '8px' }}>
                  <div className="stat-row" style={{ fontSize: '0.75rem' }}>
                    <span style={{ textTransform: 'uppercase' }}>{name}</span>
                    <span style={{ color: val < 0.3 ? 'var(--danger)' : 'var(--neon-cyan)' }}>
                      {(val * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.1)', height: '4px', marginTop: '3px', borderRadius: '2px' }}>
                    <div style={{
                      width: `${val * 100}%`,
                      height: '100%',
                      background: val < 0.3 ? 'var(--danger)' : 'var(--neon-cyan)',
                      boxShadow: `0 0 8px ${val < 0.3 ? 'var(--danger)' : 'var(--neon-cyan)'}`,
                      transition: 'width 0.5s ease',
                    }} />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </main>

      {/* === AGENTS & EVENTS (Right Panel) === */}
      <aside className="panel-right">
        <div className="section-header">
          <History size={18} />
          EVENT CHRONICLE
        </div>

        <EventStream
          narratives={narratives}
          globalEvents={globalEvents}
        />

        <div className="section-header" style={{ marginTop: '25px' }}>
          <Activity size={18} />
          AGENT CONSTELLATION
        </div>

        <AgentConstellation
          agents={agents}
          onAgentClick={(agent) => {
            setSelectedAgent(agent);
            setChatResponse("");
          }}
        />
      </aside>

      {/* === DIVINE CONSOLE (God Mode Input Well) === */}
      <div className="god-interface">
        <div style={{
          color: 'var(--neon-amber)',
          padding: '0 15px',
          fontWeight: 'bold',
          fontFamily: 'var(--font-terminal)',
          fontSize: '0.9rem',
        }}>
          /// CMD:
        </div>
        <input
          type="text"
          className="god-input"
          placeholder="ENTER DIVINE INTERVENTION..."
          value={intervention}
          onChange={(e) => setIntervention(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleIntervene()}
        />
        <button className="god-btn" onClick={handleIntervene}>EXECUTE</button>
      </div>

      {/* === AGENT MINDSPACE MODAL === */}
      {selectedAgent && (
        <div className="modal-backdrop" onClick={() => setSelectedAgent(null)}>
          <div className="chat-terminal" onClick={e => e.stopPropagation()}>
            <div className="chat-header">
              <span style={{ color: 'var(--neon-cyan)', fontFamily: 'var(--font-terminal)' }}>
                connection_established :: {selectedAgent.identity.name}
              </span>
              <button
                onClick={() => setSelectedAgent(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--neon-violet)',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-terminal)',
                  fontSize: '0.9rem',
                }}
              >
                [TERMINATE]
              </button>
            </div>
            <div className="chat-logs">
              <div className="msg-agent">
                SYSTEM: Connection secure. Subject is a {selectedAgent.identity.social_class} class citizen.
                Ideology: {selectedAgent.identity.ideology}.
              </div>
              {chatResponse && (
                <div className="msg-agent">
                  <strong>{selectedAgent.identity.name}</strong>: {chatResponse}
                </div>
              )}
              {isChatting && (
                <div className="msg-agent" style={{ opacity: 0.6 }}>
                  <em>Processing response...</em>
                </div>
              )}
            </div>
            <div style={{ padding: '15px', borderTop: '1px solid var(--neon-violet)', display: 'flex', alignItems: 'center' }}>
              <span style={{ color: 'var(--neon-amber)', marginRight: '10px', fontFamily: 'var(--font-terminal)' }}>&gt;</span>
              <input
                autoFocus
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  color: '#fff',
                  outline: 'none',
                  fontFamily: 'var(--font-terminal)',
                  fontSize: '0.9rem',
                }}
                value={chatMessage}
                onChange={e => setChatMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleChat()}
                placeholder="Transmit message..."
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
