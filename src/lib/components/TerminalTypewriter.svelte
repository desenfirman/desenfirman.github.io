<script>
	import { onMount } from 'svelte';

	/**
	 * Terminal-style animation for the home page code panel.
	 *
	 * Steps play in order:
	 *  - `code`: a multi-line source block typed like a fast typist
	 *    (several characters per frame via `charsPerTick`)
	 *  - `cmd`: the prompt appears instantly, the command is typed one
	 *    character per frame with human-ish jitter
	 *  - `out`: program output, appears in one go after a short pause
	 *  - `clear`: wipes the panel (e.g. editor closed, terminal starts fresh)
	 *  - `html`: final output rendered as trusted HTML (the contact block)
	 *
	 * @type {{
	 *   steps: (
	 *     | { kind: 'code', text: string, charsPerTick?: number }
	 *     | { kind: 'cmd', prompt: string, text: string, charsPerTick?: number }
	 *     | { kind: 'out', text: string }
	 *     | { kind: 'clear' }
	 *     | { kind: 'html', html: string }
	 *   )[],
	 *   typeSpeed?: number,
	 *   typeSpeedVariance?: number,
	 *   pause?: number
	 * }}
	 */
	let { steps = [], typeSpeed = 35, typeSpeedVariance = 30, pause = 280 } = $props();

	/** @type {(typeof steps)[]} */
	let done = $state([]);
	let currentPrompt = $state('');
	let current = $state('');
	let index = 0;
	let prevTime = performance.now();
	let cancelled = false;

	const timer = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
	const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

	async function tick(ms) {
		for (;;) {
			if (cancelled) return;
			const time = await nextFrame();
			if (time - prevTime >= ms) {
				prevTime = time;
				return;
			}
		}
	}

	async function run() {
		for (;;) {
			if (cancelled || index >= steps.length) return;
			const step = steps[index];
			const perTick = step.charsPerTick ?? 1;

			if (step.kind === 'cmd' || step.kind === 'code') {
				currentPrompt = step.kind === 'cmd' ? step.prompt : '';
				current = '';
				for (let i = perTick; i <= step.text.length + perTick; i += perTick) {
					await tick(typeSpeed + typeSpeedVariance * Math.random());
					if (cancelled) return;
					current = step.text.slice(0, Math.min(i, step.text.length));
					if (current.length >= step.text.length) break;
				}
				await timer(pause);
				if (cancelled) return;
				done = [...done, step];
				currentPrompt = '';
				current = '';
				await timer(120);
			} else if (step.kind === 'clear') {
				await timer(pause);
				if (cancelled) return;
				// editor closed — wipe everything, the terminal starts fresh
				done = [];
				currentPrompt = '';
				current = '';
				await timer(200);
			} else {
				await timer(pause);
				if (cancelled) return;
				done = [...done, step];
				if (step.kind === 'html') return; // final output stays on screen
			}

			index++;
		}
	}

	onMount(() => {
		run();
		return () => {
			cancelled = true;
		};
	});
</script>

<pre class="typewriter pre-typewriter">{#each done as step, i (i)}{#if step.kind === 'cmd'}<span class="term-prompt">{step.prompt}</span>{step.text + '\n'}{:else if step.kind === 'code'}{step.text + '\n'}{:else if step.kind === 'out'}{step.text}{:else}{@html step.html}{/if}{/each}<span class="term-prompt">{currentPrompt}</span>{current}</pre>

<style>
	.term-prompt {
		color: #7ecbff;
	}
</style>
