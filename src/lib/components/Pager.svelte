<script>
	/**
	 * Prev/next pager for the paginated blog and tag lists.
	 * @type {{ page: number, totalPages: number, basePath: string }}
	 */
	let { page, totalPages, basePath } = $props();

	const pageHref = (p) => (p <= 1 ? `${basePath}/` : `${basePath}/${p}/`);
</script>

{#if totalPages > 1}
	<ul class="prev-next">
		<li>
			{#if page > 1}
				<a class="btn btn-link" rel="prev" href={pageHref(page - 1)}>« Newer posts</a>
			{/if}
		</li>
		<li><span class="text-muted">Page {page} of {totalPages}</span></li>
		<li>
			{#if page < totalPages}
				<a class="btn btn-link" rel="next" href={pageHref(page + 1)}>Older posts »</a>
			{/if}
		</li>
	</ul>
{/if}

<style>
	.prev-next {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		list-style: none;
		padding: 0;
	}
</style>
