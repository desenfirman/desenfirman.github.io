<script>
	import '../assets/sass/main.scss';
	import '../assets/sass/components.scss';

	import Sidebar from '#lib/components/Sidebar.svelte';
	import { site, ga4MeasurementId } from '#lib/site/config.js';

	let { data, children } = $props();

	// Old CoreLayout added an `is-preload` class for ~100ms (page fade-in).
	let isPreloaded = $state(true);
	$effect(() => {
		const id = setTimeout(() => (isPreloaded = false), 100);
		return () => clearTimeout(id);
	});

	const canonical = $derived(`${site.url}${data.pathname || ''}/`);
	const ogImage = $derived(`${site.url}${site.image}`);

	const ga4Snippet = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${ga4MeasurementId}');`;
</script>

<svelte:head>
	<meta name="keywords" content={site.defaultKeywords} />
	<link rel="canonical" href={canonical} />

	<meta property="og:site_name" content={site.shortTitle} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={ogImage} />
	<meta name="twitter:site" content={site.twitterUsername} />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:image" content={ogImage} />

	{#if ga4MeasurementId}
		<script async src={`https://www.googletagmanager.com/gtag/js?id=${ga4MeasurementId}`}></script>
		<script>{ga4Snippet}</script>
	{/if}
</svelte:head>

<div class={'main-body' + (isPreloaded ? ' is-preload' : '')}>
	<Sidebar />
	{@render children?.()}
</div>
