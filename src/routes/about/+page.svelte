<script>
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import { formatTitle } from '#lib/site/config.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>{formatTitle('About')}</title>
	<meta name="description" content="About Dese Narfa Firmansyah — summary, work experience and contact." />
</svelte:head>

<ContentLayout breadcrumbItems={[{ link: '/about', name: 'About' }]}>
	<div class="container-fluid">
		<main class="text-body">
			<!-- build-time rendered markdown sections -->
			{@html data.summaryHtml}
		</main>
	</div>

	<div class="container-fluid">
		<section class="text-body">
			{@html data.workHtml}
		</section>
	</div>

	<div class="container-fluid">
		<section class="text-body" id="credit">
			{@html data.creditHtml}
		</section>
	</div>

	<div class="container-fluid">
		<section class="text-body">
			{@html data.contactHtml}
		</section>
	</div>
</ContentLayout>
