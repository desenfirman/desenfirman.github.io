<script>
	import { onMount } from 'svelte';
	import { disqus } from '#lib/site/config.js';

	/**
	 * Disqus thread embed (replaces the `disqus-react` package).
	 * Wrap in `{#key pageUrl}` so navigating between posts resets the thread.
	 *
	 * @type {{ pageUrl: string, identifier: string, title: string, shortname?: string }}
	 */
	let { pageUrl, identifier, title, shortname = disqus.shortname } = $props();

	onMount(() => {
		if (!shortname) return;

		window.disqus_config = function () {
			this.page.url = pageUrl;
			this.page.identifier = identifier;
			this.page.title = title;
		};

		const script = document.createElement('script');
		script.src = `https://${shortname}.disqus.com/embed.js`;
		script.setAttribute('data-timestamp', String(+new Date()));
		document.head.appendChild(script);

		return () => {
			script.remove();
			delete window.disqus_config;
		};
	});
</script>

<div id="disqus_thread"></div>

<style>
	#disqus_thread {
		margin-bottom: 6rem;
	}
</style>
