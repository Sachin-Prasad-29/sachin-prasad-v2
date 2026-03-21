import { useEffect, useRef } from 'react';

const COLORS = [
  '#448aff', // Blue
  '#f44336', // Red
  '#ffc107', // Yellow
  '#43a047', // Green
  '#9c27b0', // Purple
  '#ff9800', // Orange
  '#e91e63'  // Pink
];

class Particle {
  x: number;
  y: number;
  angle: number;
  radius: number;
  color: string;
  speed: number;
  length: number;
  thickness: number;

  constructor(centerX: number, centerY: number) {
    this.angle = Math.random() * Math.PI * 2;
    // Concentrate particles more towards the center, but allow spread
    this.radius = Math.pow(Math.random(), 1.5) * 800 + 50; 
    this.x = centerX + Math.cos(this.angle) * this.radius;
    this.y = centerY + Math.sin(this.angle) * this.radius;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    // Speed maps inversely to radius for realistic vortex feel
    this.speed = (Math.random() * 0.002 + 0.0005) * (Math.random() > 0.5 ? 1 : -1); 
    this.length = Math.random() * 12 + 4;
    this.thickness = Math.random() * 2 + 1.5;
  }

  update(centerX: number, centerY: number) {
    this.angle += this.speed;
    this.x = centerX + Math.cos(this.angle) * this.radius;
    this.y = centerY + Math.sin(this.angle) * this.radius;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);
    // Align dash towards the center to simulate radiating swirl
    ctx.rotate(this.angle);
    
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.roundRect(0, -this.thickness / 2, this.length, this.thickness, this.thickness);
    ctx.fill();
    ctx.restore();
  }
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: Particle[] = [];
    let animationFrameId: number;
    let scrollY = window.scrollY;

    const calculateCenter = () => {
      // Position the vortex on the right side
      return {
        x: window.innerWidth * 0.85,
        y: window.innerHeight * 0.5
      };
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      // Re-initialize to handle new screen dimensions cleanly
      const center = calculateCenter();
      particles = [];
      for (let i = 0; i < 600; i++) {
        particles.push(new Particle(center.x, center.y));
      }
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll);
    resize();

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const center = calculateCenter();
      // Apply subtle parallax effect to the vortex center based on scroll
      const currentCenterY = center.y - (scrollY * 0.3);

      particles.forEach(p => {
        p.update(center.x, currentCenterY);
        p.draw(ctx);
      });
      
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        pointerEvents: 'none',
        opacity: 0.85 // High opacity to make colors pop
      }} 
    />
  );
}
