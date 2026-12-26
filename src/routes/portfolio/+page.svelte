<script>
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import PortfolioCard from '#lib/components/PortfolioCard.svelte';
	import HLine from '#lib/components/HLine.svelte';
	import { formatTitle } from '#lib/site/config.js';

	let { data } = $props();

	// Same as the old Gatsby portfolio: 4 repos per page, paged via
	// `/portfolio/?p=<n>` with « Previous / Next » and hatch lines.
	const PER_PAGE = 4;
	const totalPages = $derived(Math.max(1, Math.ceil(data.repos.length / PER_PAGE)));
	// `url.searchParams` is unavailable during prerendering, so only read it
	// in the browser (the static shell defaults to page 1 until hydrated).
	const pParam = $derived(browser ? page.url.searchParams.get('p') : null);
	const currentPage = $derived(
		Math.min(totalPages, Math.max(1, Number(pParam) || 1))
	);
	const visibleRepos = $derived(
		data.repos.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE)
	);
</script>

<svelte:head>
	<title>{formatTitle('Portfolio')}</title>
	<meta name="description" content="Portfolio repositories of Dese Narfa Firmansyah." />
</svelte:head>

<ContentLayout breadcrumbItems={[{ link: '/portfolio', name: 'Portfolio' }]}>
	<div class="container">
	<div class="d-flex flex-wrap">
		{#if visibleRepos.length > 0}
			{#each visibleRepos as repo (repo.name)}
				<PortfolioCard
					name={repo.name}
					description={repo.description}
					lastUpdate={repo.lastUpdate}
					thumbnailUrl={repo.thumbnailUrl}
				/>
			{/each}
		{:else}
			<div class="container">
				<p style="text-align: center; margin-top: 28vh; margin-bottom: 28vh">
					{data.failed
						? 'Oh noes, could not load repositories from GitHub :('
						: 'No portfolio repositories found.'}
				</p>
			</div>
		{/if}
	</div>
	<HLine />
	<ul class="pager">
		<li>
			<a
				class={'btn btn-link' + (currentPage <= 1 ? ' disabled' : '')}
				aria-disabled={currentPage <= 1 ? 'true' : undefined}
				tabindex={currentPage <= 1 ? -1 : undefined}
				rel="prev"
				href={currentPage > 1 ? `/portfolio/?p=${currentPage - 1}` : '/portfolio/'}
			>« Previous</a>
		</li>
		<li>
			<a
				class={'btn btn-link' + (currentPage >= totalPages ? ' disabled' : '')}
				aria-disabled={currentPage >= totalPages ? 'true' : undefined}
				tabindex={currentPage >= totalPages ? -1 : undefined}
				rel="next"
				href={`/portfolio/?p=${currentPage + 1}`}
			>Next »</a>
		</li>
	</ul>
	<HLine />
	</div>
</ContentLayout>

<style>
	.pager {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		list-style: none;
		padding: 0;
	}
	.pager li {
		margin: 0;
	}
</style>
