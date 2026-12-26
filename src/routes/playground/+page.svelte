<script>
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import { formatTitle } from '#lib/site/config.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>{formatTitle('Playground')}</title>
	<meta name="description" content="Experiments and Google Colab notebooks." />
</svelte:head>

<ContentLayout breadcrumbItems={[{ link: '/playground', name: 'Playground' }]}>
	<div class="container-fluid">
		<main class="text-body">
			<!-- build-time rendered markdown -->
			{@html data.html}
		</main>
	</div>
</ContentLayout>
