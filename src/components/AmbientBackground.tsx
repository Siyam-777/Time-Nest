import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  baseAlpha: number;
  color: string;
}

export const AmbientBackground: React.FC<{ theme?: string }> = ({ theme = 'midnight' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Color palettes based on theme
    const colors =
      theme === 'light'
        ? ['rgba(0, 217, 255, 0.2)', 'rgba(0, 72, 204, 0.2)', 'rgba(181, 196, 255, 0.25)']
        : ['#00d9ff', '#0048cc', '#b5c4ff', '#9c27b0', '#ffffff'];

    const particleCount = width < 600 ? 28 : 45;
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const radius = Math.random() * 2.2 + 0.8;
      const baseAlpha = Math.random() * 0.45 + 0.15;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius,
        alpha: baseAlpha,
        baseAlpha,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    let time = 0;

    const render = () => {
      time += 0.01;
      ctx.clearRect(0, 0, width, height);

      // Radial Ambient Gradient
      const isOled = theme === 'oled';
      const isLight = theme === 'light';

      const bgGrad = ctx.createRadialGradient(
        width * 0.5 + Math.sin(time * 0.5) * 80,
        height * 0.3 + Math.cos(time * 0.3) * 60,
        10,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );

      if (isLight) {
        bgGrad.addColorStop(0, '#e8f4fc');
        bgGrad.addColorStop(0.5, '#dbe7f5');
        bgGrad.addColorStop(1, '#cddceb');
      } else if (isOled) {
        bgGrad.addColorStop(0, '#0a0d14');
        bgGrad.addColorStop(0.6, '#030407');
        bgGrad.addColorStop(1, '#000000');
      } else {
        // Deep Midnight Black
        bgGrad.addColorStop(0, '#0f172a');
        bgGrad.addColorStop(0.4, '#0b1020');
        bgGrad.addColorStop(0.8, '#080a12');
        bgGrad.addColorStop(1, '#040509');
      }

      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Render Soft Floating Nebulae
      if (!isLight) {
        const glow1X = width * 0.25 + Math.sin(time * 0.2) * 100;
        const glow1Y = height * 0.35 + Math.cos(time * 0.25) * 80;
        const glow1 = ctx.createRadialGradient(glow1X, glow1Y, 0, glow1X, glow1Y, 280);
        glow1.addColorStop(0, 'rgba(0, 217, 255, 0.08)');
        glow1.addColorStop(1, 'rgba(0, 217, 255, 0)');
        ctx.fillStyle = glow1;
        ctx.beginPath();
        ctx.arc(glow1X, glow1Y, 280, 0, Math.PI * 2);
        ctx.fill();

        const glow2X = width * 0.75 + Math.cos(time * 0.3) * 110;
        const glow2Y = height * 0.7 + Math.sin(time * 0.2) * 90;
        const glow2 = ctx.createRadialGradient(glow2X, glow2Y, 0, glow2X, glow2Y, 320);
        glow2.addColorStop(0, 'rgba(0, 72, 204, 0.09)');
        glow2.addColorStop(1, 'rgba(0, 72, 204, 0)');
        ctx.fillStyle = glow2;
        ctx.beginPath();
        ctx.arc(glow2X, glow2Y, 320, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        p.alpha = p.baseAlpha + Math.sin(time * 2 + p.x) * 0.15;

        ctx.save();
        ctx.globalAlpha = Math.max(0.05, Math.min(1, p.alpha));
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />;
};
