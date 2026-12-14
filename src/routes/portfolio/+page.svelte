<script>
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import PortfolioCard from '#lib/components/PortfolioCard.svelte';
	import HLine from '#lib/components/HLine.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Portfolio</title>
	<meta name="description" content="Portfolio repositories of Dese Narfa Firmansyah." />
</svelte:head>

<ContentLayout breadcrumbItems={[{ link: '/portfolio', name: 'Portfolio' }]}>
	<div class="d-flex flex-wrap">
		{#if data.repos.length > 0}
			{#each data.repos as repo (repo.name)}
				<PortfolioCard name={repo.name} description={repo.description} lastUpdate={repo.lastUpdate} thumbnailUrl={repo.thumbnailUrl} />
			{/each}
		{:else}
			<div class="container">
				<p style="text-align: center; margin-top: 28vh; margin-bottom: 28vh">
					{data.failed ? 'Oh noes, could not load repositories from GitHub :(' : 'No portfolio repositories found.'}
				</p>
			</div>
		{/if}
	</div>
	<HLine />
</ContentLayout>
