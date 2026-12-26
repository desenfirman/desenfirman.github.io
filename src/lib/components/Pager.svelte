<script>
	import HLine from './HLine.svelte';

	/**
	 * Pagination matching the old Gatsby blog/tag lists: hatch line, numbered
	 * pages with « Previous Page / Next Page », hatch line.
	 * @type {{ page: number, totalPages: number, basePath: string }}
	 */
	let { page, totalPages, basePath } = $props();

	const pageHref = (p) => (p <= 1 ? `${basePath}/` : `${basePath}/${p}/`);
</script>

{#if totalPages > 1}
	<HLine />
	<ul class="pager">
		{#if page > 1}
			<li>
				<a class="btn btn-link" rel="prev" href={pageHref(page - 1)}>« Previous Page</a>
			</li>
		{/if}
		{#each Array(totalPages) as _, i (i)}
			<li>
				<a
					class={'btn btn-link' + (i + 1 === page ? ' disabled' : '')}
					aria-current={i + 1 === page ? 'page' : undefined}
					href={pageHref(i + 1)}
				>{i + 1}</a>
			</li>
		{/each}
		{#if page < totalPages}
			<li>
				<a class="btn btn-link" rel="next" href={pageHref(page + 1)}>Next Page »</a>
			</li>
		{/if}
	</ul>
	<HLine />
{/if}

<style>
	.pager {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		list-style: none;
		padding: 0;
	}
	.pager li {
		margin: 0;
	}
</style>
