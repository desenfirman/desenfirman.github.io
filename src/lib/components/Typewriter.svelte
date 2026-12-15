<script>
	import { onMount } from 'svelte';

	/**
	 * Faithful port of the old React `Typewriter` class component.
	 *
	 * Segments are typed one by one; when a segment is `{ html }` it is not
	 * typed but appended permanently after the previously typed segment.
	 * After each typed segment there is a pause, then — depending on flags —
	 * a backspace pass:
	 *  - `shouldReplace`: clears everything instantly, keeps typing from scratch
	 *  - `repeat`: deletes the current text character by character, then moves
	 *    on to the next segment, looping forever
	 *
	 * @type {{
	 *   segments: (string | { html: string })[],
	 *   typeSpeed?: number,
	 *   typeSpeedVariance?: number,
	 *   deleteSpeed?: number,
	 *   shouldReplace?: boolean,
	 *   repeat?: boolean,
	 *   timeBeforeSwitch?: number,
	 *   charsPerTick?: number
	 * }}
	 */
	let {
		segments = [],
		typeSpeed = 30,
		typeSpeedVariance = 90,
		deleteSpeed = 20,
		shouldReplace = false,
		repeat = false,
		timeBeforeSwitch = 2000,
		charsPerTick = 1
	} = $props();

	let content = $state('');
	/** @type {{ type: 'text' | 'html', value: string }[]} */
	let rendered = $state([]);
	let index = 0;
	let prevTime = performance.now();
	let cancelled = false;

	const timer = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
	const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

	/** Old behaviour: re-check against `prev_time` on every frame until the delay elapsed. */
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

	async function typeAnim(text) {
		while (content.length < text.length) {
			await tick(typeSpeed + typeSpeedVariance * Math.random());
			if (cancelled) return;
			content = text.slice(0, Math.min(text.length, content.length + charsPerTick));
		}
	}

	async function backspaceAnim() {
		if (shouldReplace) {
			content = '';
			rendered = [];
		}
		if (repeat) {
			while (content.length !== 0) {
				await tick(deleteSpeed);
				if (cancelled) return;
				content = content.slice(0, Math.max(0, content.length - Math.max(1, Math.ceil(charsPerTick / 2))));
			}
		}
	}

	async function run() {
		for (;;) {
			if (cancelled) return;
			const segment = segments[index];
			if (typeof segment === 'string') {
				await typeAnim(segment);
				if (cancelled) return;
				await timer(timeBeforeSwitch);
			} else {
				content = '';
				rendered = [...rendered, { type: 'text', value: segments[index - 1] ?? '' }, { type: 'html', value: segment.html }];
			}
			if (cancelled) return;

			// switch hook
			if (index !== segments.length - 1 || repeat) {
				await backspaceAnim();
				await timer(200);
				index = index === segments.length - 1 ? 0 : index + 1;
			} else {
				return;
			}
		}
	}

	// Plain onMount: run() reads reactive state (content/segments), so an
	// $effect would track them and re-run (cancelling itself) on every
	// typed character. onMount fires once per component lifetime.
	onMount(() => {
		run();
		return () => {
			cancelled = true;
		};
	});
</script>

{#each rendered as item (item.value + item.type)}
	{#if item.type === 'html'}
		{@html item.value}
	{:else}
		{item.value}
	{/if}
{/each}{content}
