import React, { useEffect, useRef } from "react";

interface SpaceBackgroundProps {
  theme: "dark" | "light";
}

export default function SpaceBackground({ theme }: SpaceBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle/Star definition
    interface Star {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
      color: string;
    }

    const stars: Star[] = [];
    const starCount = 120;

    // Nebula parameters
    let nebulaAngle = 0;

    const generateStars = () => {
      stars.length = 0;
      for (let i = 0; i < starCount; i++) {
        const size = Math.random() * 1.5 + 0.5;
        const colorVal = Math.random();
        let color = "rgba(255, 255, 255, ";
        if (colorVal > 0.8) {
          color = "rgba(103, 232, 249, "; // Cyan star
        } else if (colorVal > 0.65) {
          color = "rgba(192, 132, 252, "; // Purple star
        }

        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size,
          speedX: (Math.random() - 0.5) * 0.08,
          speedY: (Math.random() - 0.5) * 0.08,
          opacity: Math.random() * 0.8 + 0.2,
          color,
        });
      }
    };

    generateStars();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      generateStars();
    };

    window.addEventListener("resize", handleResize);

    // Animation loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (theme === "dark") {
        // 1. Draw interstellar space background
        ctx.fillStyle = "#09090b";
        ctx.fillRect(0, 0, width, height);

        // 2. Draw colorful, morphing Nebulae (radial gradients)
        nebulaAngle += 0.001;
        const nebulaX1 = width / 2 + Math.cos(nebulaAngle) * (width * 0.15);
        const nebulaY1 = height / 2 + Math.sin(nebulaAngle * 0.7) * (height * 0.15);
        const nebulaX2 = width / 3 + Math.sin(nebulaAngle * 1.2) * (width * 0.1);
        const nebulaY2 = height * 0.6 + Math.cos(nebulaAngle * 0.8) * (height * 0.1);

        // Nebula 1: Deep Indigo / Purple
        const grad1 = ctx.createRadialGradient(nebulaX1, nebulaY1, 50, nebulaX1, nebulaY1, width * 0.4);
        grad1.addColorStop(0, "rgba(88, 28, 135, 0.08)"); // Purple
        grad1.addColorStop(0.5, "rgba(30, 27, 75, 0.04)"); // Indigo
        grad1.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad1;
        ctx.fillRect(0, 0, width, height);

        // Nebula 2: Deep Blue / Cyan
        const grad2 = ctx.createRadialGradient(nebulaX2, nebulaY2, 30, nebulaX2, nebulaY2, width * 0.35);
        grad2.addColorStop(0, "rgba(6, 182, 212, 0.06)"); // Cyan
        grad2.addColorStop(0.5, "rgba(15, 23, 42, 0.03)"); // Slate
        grad2.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad2;
        ctx.fillRect(0, 0, width, height);
      } else {
        // Light theme: clean space laboratory background
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, width, height);

        // Soft, pristine cool-blue ambient glow
        const gradLight = ctx.createRadialGradient(width * 0.5, height * 0.5, 100, width * 0.5, height * 0.5, width * 0.6);
        gradLight.addColorStop(0, "rgba(224, 242, 254, 0.4)"); // light blue
        gradLight.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = gradLight;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Draw Stars/Particles
      stars.forEach((star) => {
        // Update positions
        star.x += star.speedX;
        star.y += star.speedY;

        // Loop screen edge crossing
        if (star.x < 0) star.x = width;
        if (star.x > width) star.x = 0;
        if (star.y < 0) star.y = height;
        if (star.y > height) star.y = 0;

        // Drifting twinkling/pulsating opacity
        const twinkle = Math.sin(Date.now() * 0.001 * star.size + star.x) * 0.15;
        const finalOpacity = Math.max(0.1, Math.min(1, star.opacity + twinkle));

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        
        if (theme === "dark") {
          ctx.fillStyle = `${star.color}${finalOpacity})`;
        } else {
          // In light theme, make drifting dust particles soft slate/blue
          ctx.fillStyle = `rgba(148, 163, 184, ${finalOpacity * 0.6})`;
        }
        
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 pointer-events-none w-full h-full block"
      id="space-cosmos-canvas"
    />
  );
}
