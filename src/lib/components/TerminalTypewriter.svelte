<script>
	import { onMount } from 'svelte';

	/**
	 * Terminal-style animation for the home page code panel.
	 *
	 * Steps play in order:
	 *  - `cmd`: the prompt appears instantly, the command is typed like a fast
	 *    typist (one character per frame, human-ish jitter)
	 *  - `out`: program output, appears in one go after a short pause
	 *  - `html`: final output rendered as trusted HTML (the contact block)
	 *
	 * @type {{
	 *   steps: (
	 *     | { kind: 'cmd', prompt: string, text: string }
	 *     | { kind: 'out', text: string }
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

			if (step.kind === 'cmd') {
				currentPrompt = step.prompt;
				current = '';
				for (let i = 1; i <= step.text.length; i++) {
					await tick(typeSpeed + typeSpeedVariance * Math.random());
					if (cancelled) return;
					current = step.text.slice(0, i);
				}
				await timer(pause);
				if (cancelled) return;
				done = [...done, step];
				currentPrompt = '';
				current = '';
				await timer(120);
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

<pre class="typewriter pre-typewriter">{#each done as step, i (i)}{#if step.kind === 'cmd'}<span class="term-prompt">{step.prompt}</span>{step.text + '\n'}{:else if step.kind === 'out'}{step.text}{:else}{@html step.html}{/if}{/each}<span class="term-prompt">{currentPrompt}</span>{current}</pre>

<style>
	.term-prompt {
		color: #7ecbff;
	}
</style>
