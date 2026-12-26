<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { formatTitle } from '#lib/site/config.js';

	// The old Gatsby portfolio detail pages lived at `/portfolio/r/?name=<repo>`.
	// Keep those links alive by forwarding to the prerendered `/portfolio/<repo>/`.
	onMount(() => {
		const name = page.url.searchParams.get('name');
		const target = name ? `/portfolio/${encodeURIComponent(name)}/` : '/portfolio/';
		goto(target, { replaceState: true });
	});
</script>

<svelte:head>
	<title>{formatTitle('Portfolio')}</title>
</svelte:head>

<div class="container-fluid" style="margin-top: 6em; margin-bottom: 12em">
	<p>Redirecting… <a href="/portfolio/">Go to portfolio</a></p>
</div>
