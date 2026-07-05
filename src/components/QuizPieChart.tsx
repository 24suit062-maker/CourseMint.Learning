import { useState, useEffect } from 'react';
import { motion } from 'motion/react';

interface QuizPieChartProps {
  correct: number;
  total: number;
}

export default function QuizPieChart({ correct, total }: QuizPieChartProps) {
  const incorrect = total - correct;
  const correctPercent = Math.round((correct / total) * 100);
  const incorrectPercent = 100 - correctPercent;

  const [animatedPercent, setAnimatedPercent] = useState(0);

  useEffect(() => {
    // Smooth percentage number rolling animation
    const duration = 1000;
    const steps = 60;
    const stepTime = duration / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      // Ease out quad
      const easedProgress = progress * (2 - progress);
      setAnimatedPercent(Math.round(easedProgress * correctPercent));

      if (currentStep >= steps) {
        clearInterval(timer);
        setAnimatedPercent(correctPercent);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [correctPercent]);

  // Circumference calculation for r=40 (2 * PI * r = ~251.327)
  const r = 40;
  const circ = 2 * Math.PI * r;
  const correctDash = (correct / total) * circ;
  const incorrectDash = (incorrect / total) * circ;

  const [activeSegment, setActiveSegment] = useState<'correct' | 'incorrect' | null>(null);

  return (
    <div id="quiz-pie-chart" className="flex flex-col sm:flex-row items-center justify-center gap-8 p-6 rounded-2xl bg-slate-900/40 border border-white/5 backdrop-blur-md max-w-md mx-auto shadow-inner">
      {/* Chart Canvas */}
      <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
        <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
          <defs>
            {/* Correct Wedge Gradient and Glow */}
            <linearGradient id="correctGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <filter id="glowCorrect" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#10b981" floodOpacity="0.45" />
            </filter>

            {/* Incorrect Wedge Gradient and Glow */}
            <linearGradient id="incorrectGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#be123c" />
            </linearGradient>
            <filter id="glowIncorrect" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#f43f5e" floodOpacity="0.45" />
            </filter>
          </defs>

          {/* Inner grey tracking circle */}
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="transparent"
            stroke="#1e293b"
            strokeWidth="8"
          />

          {/* Correct Segment */}
          {correct > 0 && (
            <motion.circle
              cx="50"
              cy="50"
              r={r}
              fill="transparent"
              stroke="url(#correctGrad)"
              strokeWidth={activeSegment === 'correct' ? '11' : '8'}
              strokeDasharray={`${correctDash} ${circ}`}
              strokeDashoffset="0"
              strokeLinecap={incorrect > 0 ? "butt" : "round"}
              className="transition-all duration-300 ease-out cursor-pointer"
              style={{
                filter: activeSegment === 'correct' ? 'url(#glowCorrect)' : 'none',
              }}
              onMouseEnter={() => setActiveSegment('correct')}
              onMouseLeave={() => setActiveSegment(null)}
              initial={{ strokeDasharray: `0 ${circ}` }}
              animate={{ strokeDasharray: `${correctDash} ${circ}` }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          )}

          {/* Incorrect Segment */}
          {incorrect > 0 && (
            <motion.circle
              cx="50"
              cy="50"
              r={r}
              fill="transparent"
              stroke="url(#incorrectGrad)"
              strokeWidth={activeSegment === 'incorrect' ? '11' : '8'}
              strokeDasharray={`${incorrectDash} ${circ}`}
              strokeDashoffset={`-${correctDash}`}
              strokeLinecap={correct > 0 ? "butt" : "round"}
              className="transition-all duration-300 ease-out cursor-pointer"
              style={{
                filter: activeSegment === 'incorrect' ? 'url(#glowIncorrect)' : 'none',
              }}
              onMouseEnter={() => setActiveSegment('incorrect')}
              onMouseLeave={() => setActiveSegment(null)}
              initial={{ strokeDasharray: `0 ${circ}`, strokeDashoffset: "0" }}
              animate={{ strokeDasharray: `${incorrectDash} ${circ}`, strokeDashoffset: `-${correctDash}` }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          )}
        </svg>

        {/* Inner Score Badge display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-3xl font-extrabold font-sans tracking-tight text-white leading-none">
            {animatedPercent}%
          </span>
          <span className="text-[9px] font-mono font-semibold text-gray-400 tracking-wider uppercase mt-1">
            SCORE
          </span>
        </div>
      </div>

      {/* Legend and Metrics Card */}
      <div className="flex flex-col gap-3 select-none w-full sm:w-auto">
        {/* Correct metrics indicator */}
        <div 
          className={`flex items-center gap-3 p-2.5 rounded-xl transition-all border ${
            activeSegment === 'correct' 
              ? 'bg-emerald-500/10 border-emerald-500/30' 
              : 'bg-transparent border-transparent'
          }`}
          onMouseEnter={() => setActiveSegment('correct')}
          onMouseLeave={() => setActiveSegment(null)}
        >
          <div className="h-3 w-3 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
          <div className="text-left">
            <div className="text-xs font-semibold text-white">Correct Answers</div>
            <div className="text-[10px] font-mono text-emerald-400 font-bold">{correct} / {total} ({correctPercent}%)</div>
          </div>
        </div>

        {/* Incorrect metrics indicator */}
        <div 
          className={`flex items-center gap-3 p-2.5 rounded-xl transition-all border ${
            activeSegment === 'incorrect' 
              ? 'bg-red-500/10 border-red-500/30' 
              : 'bg-transparent border-transparent'
          }`}
          onMouseEnter={() => setActiveSegment('incorrect')}
          onMouseLeave={() => setActiveSegment(null)}
        >
          <div className="h-3 w-3 rounded-full bg-gradient-to-br from-red-400 to-red-600 shadow-[0_0_8px_rgba(244,63,94,0.5)]" />
          <div className="text-left">
            <div className="text-xs font-semibold text-white">Incorrect Answers</div>
            <div className="text-[10px] font-mono text-red-400 font-bold">{incorrect} / {total} ({incorrectPercent}%)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
