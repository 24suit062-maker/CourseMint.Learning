import { useApp } from '../context/AppContext';

export default function Hero3D() {
  const { themeColor } = useApp();

  // Select smooth ambient gradients and grid patterns based on the chosen theme
  const getThemeColors = () => {
    switch (themeColor) {
      case 'purple':
        return {
          glow1: 'bg-purple-600/10',
          glow2: 'bg-fuchsia-600/10',
          gridColor: 'rgba(168, 85, 247, 0.05)',
        };
      case 'white':
        return {
          glow1: 'bg-sky-500/8',
          glow2: 'bg-indigo-500/8',
          gridColor: 'rgba(14, 165, 233, 0.04)',
        };
      case 'black':
        return {
          glow1: 'bg-rose-600/10',
          glow2: 'bg-violet-600/10',
          gridColor: 'rgba(225, 29, 72, 0.05)',
        };
      default: // cyan
        return {
          glow1: 'bg-cyan-500/10',
          glow2: 'bg-blue-600/10',
          gridColor: 'rgba(6, 182, 212, 0.05)',
        };
    }
  };

  const colors = getThemeColors();

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden" id="hero-3d-canvas">
      {/* Modern, elegant CSS Dot-Grid Backdrop */}
      <div 
        className="absolute inset-0 w-full h-full transition-all duration-700" 
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, ${colors.gridColor} 1px, transparent 0)`,
          backgroundSize: '32px 32px',
        }}
      />
      
      {/* Soft hardware-accelerated ambient blurs */}
      <div className={`absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full blur-[130px] transition-all duration-1000 ${colors.glow1}`} />
      <div className={`absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full blur-[130px] transition-all duration-1000 ${colors.glow2}`} />
    </div>
  );
}
