<script>
	import { onMount } from 'svelte';

	/**
	 * Minimal canvas particle field — replaces `react-particles-js`.
	 *
	 * Matches the old site's configuration: 40 particles, light grey dots
	 * connected by faint white lines, constant drift that wraps at the edges,
	 * no mouse interaction.
	 *
	 * @type {{ count?: number, lineDistance?: number, speed?: number, color?: string, lineColor?: string }}
	 */
	let { count = 40, lineDistance = 150, speed = 2, color = '#b3b3b3', lineColor = '#ffffff' } = $props();

	/** @type {HTMLCanvasElement} */
	let canvas;

	function hexToRgb(hex) {
		const value = hex.replace('#', '');
		return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
	}

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const rgb = hexToRgb(color);
		const lineRgb = hexToRgb(lineColor);
		let dpr = Math.min(window.devicePixelRatio || 1, 2);
		/** @type { { x: number, y: number, vx: number, vy: number, r: number }[]} */
		let particles = [];
		let width = 0;
		let height = 0;
		let rafId = 0;

		const spawn = (n) => {
			particles = Array.from({ length: n }, () => ({
				x: Math.random() * width,
				y: Math.random() * height,
				vx: (Math.random() - 0.5) * 2 * speed,
				vy: (Math.random() - 0.5) * 2 * speed,
				r: 1 + Math.random() * 3.5
			}));
		};

		const resize = () => {
			if (!canvas) return;
			width = canvas.offsetWidth;
			height = canvas.offsetHeight;
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = width * dpr;
			canvas.height = height * dpr;
			if (particles.length === 0) spawn(count);
		};

		const step = () => {
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, width, height);

			for (const p of particles) {
				p.x += p.vx;
				p.y += p.vy;
				// "out" mode: wrap around the edges
				if (p.x < 0) p.x = width;
				else if (p.x > width) p.x = 0;
				if (p.y < 0) p.y = height;
				else if (p.y > height) p.y = 0;
			}

			ctx.lineWidth = 1;
			for (let i = 0; i < particles.length; i++) {
				const a = particles[i];
				for (let j = i + 1; j < particles.length; j++) {
					const b = particles[j];
					const dx = a.x - b.x;
					const dy = a.y - b.y;
					const dist = Math.hypot(dx, dy);
					if (dist < lineDistance) {
						const opacity = 0.4 * (1 - dist / lineDistance);
						ctx.strokeStyle = `rgba(${lineRgb.join(',')}, ${opacity})`;
						ctx.beginPath();
						ctx.moveTo(a.x, a.y);
						ctx.lineTo(b.x, b.y);
						ctx.stroke();
					}
				}
			}

			for (const p of particles) {
				ctx.fillStyle = `rgba(${rgb.join(',')}, 0.5)`;
				ctx.beginPath();
				ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
				ctx.fill();
			}

			rafId = requestAnimationFrame(step);
		};

		resize();
		// ResizeObserver must observe an element: the canvas itself carries the
		// 100% sizing, so it is a valid resize source (and `wrapper` from the
		// old implementation was never bound, which threw inside the mount
		// effect and could abort the whole effect flush).
		const observer = new ResizeObserver(resize);
		observer.observe(canvas);
		rafId = requestAnimationFrame(step);

		return () => {
			cancelAnimationFrame(rafId);
			observer.disconnect();
		};
	});
</script>

<canvas bind:this={canvas}></canvas>

<style>
	:host {
		display: block;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
		/* purely decorative — must never swallow clicks on the content above it */
		pointer-events: none;
	}
</style>
