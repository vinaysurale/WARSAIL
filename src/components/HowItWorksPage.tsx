import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Database,
  Cpu,
  Wrench,
  RotateCcw,
  GitBranch,
  ShieldCheck,
} from 'lucide-react';
import { SIMULATION_SAFETY_NOTE, PASSED_DISCLAIMER } from '../data/story';

interface HowItWorksPageProps {
  onBack: () => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onBack }) => {
  const steps = [
    {
      icon: Database,
      title: '1. Village Data Model',
      color: '#3B6EA5',
      text: 'Every building and security setting in WARSAIL is stored as typed, in-memory game data (for example, pw_gate_default_pass: false). No real server, port, or file exists behind it.',
    },
    {
      icon: Cpu,
      title: '2. Deterministic Rule Engine',
      color: '#6D28D9',
      text: 'When you press Ready for Attack, a pure TypeScript function checks the scenario’s rule list against the current village settings. Identical village data always yields the exact same result.',
    },
    {
      icon: Wrench,
      title: '3. Real Repairs vs Cosmetics',
      color: '#0E9F8E',
      text: 'Security repairs mutate the fictional rule keys (e.g., false → true). Cosmetic upgrades only decorate the building or boost morale—they never flip a security check.',
    },
    {
      icon: RotateCcw,
      title: '4. Retest the Same Scenario',
      color: '#D97706',
      text: 'Running the scenario again re-evaluates the exact same rule chain against the updated state, proving cleanly why your repair blocked Kratos’s attempt.',
    },
    {
      icon: GitBranch,
      title: '5. Attack Path & Replay',
      color: '#C2410C',
      text: 'Every evaluation emits a step-by-step replay timeline and labeled simulated evidence so learners can inspect the exact node that let Kratos through—or stopped him.',
    },
  ];

  return (
    <div className="how-screen">
      <div className="how-container">
        <div className="how-top-bar">
          <button type="button" className="btn btn-outline btn-sm" onClick={onBack}>
            <ArrowLeft size={16} />
            Back to Game
          </button>
          <span className="pill pill-teal">
            <ShieldCheck size={14} /> Educational CS Showcase
          </span>
        </div>

        <header className="how-hero">
          <h1>How the WARSAIL Simulation Works</h1>
          <p>{SIMULATION_SAFETY_NOTE}</p>
        </header>

        <section className="panel how-pipeline">
          <h2>Deterministic Evaluation Flow</h2>
          <div className="pipeline-chain">
            <div className="pipe-box">Village Settings (JSON)</div>
            <ArrowRight size={20} />
            <div className="pipe-box pipe-purple">Scenario Rules</div>
            <ArrowRight size={20} />
            <div className="pipe-box pipe-teal">evaluateScenario()</div>
            <ArrowRight size={20} />
            <div className="pipe-box pipe-amber">Replay &amp; Outcome</div>
          </div>
          <p className="pipe-note">
            Because <code>evaluateScenario()</code> uses zero randomness and zero external calls,
            anyone presenting WARSAIL can reliably show a breach, apply a repair, and retest to see
            the exact blocking rule light up.
          </p>
        </section>

        <div className="how-steps-grid">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <article key={s.title} className="panel how-step-card">
                <div className="how-step-icon" style={{ backgroundColor: s.color }}>
                  <Icon size={22} color="#FFFFFF" />
                </div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            );
          })}
        </div>

        <section className="panel how-safety-card">
          <h2>Safety Boundaries &amp; Honest Claims</h2>
          <ul>
            <li>WARSAIL never connects to, scans, or modifies real computers, websites, or networks.</li>
            <li>No real exploit code, attack payloads, or hacking commands appear anywhere in the app.</li>
            <li>All progress lives strictly in your browser’s <code>localStorage</code>.</li>
            <li>{PASSED_DISCLAIMER}</li>
          </ul>
        </section>
      </div>
    </div>
  );
};
