<script>
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import Fuse from 'fuse.js';

	import { postUrl } from '#lib/site/utils.js';
	import { formatTitle } from '#lib/site/config.js';

	let { data } = $props();

	/** Client-side fuzzy search over the build-time post index.
	 *  Replaces the old Algolia setup, which was overkill for a handful of posts. */
	let query = $state('');

	const fuse = $derived(
		new Fuse(data.posts, {
			keys: ['title', 'excerpt', 'tags'],
			threshold: 0.4,
			ignoreLocation: true
		})
	);

	const results = $derived(query.trim() ? fuse.search(query.trim()).map((r) => r.item) : data.posts);
</script>

<svelte:head>
	<title>{formatTitle('Search')}</title>
	<meta name="description" content="Search through the blog posts on this website." />
</svelte:head>

<ContentLayout breadcrumbItems={[{ link: '/search', name: 'Search' }]}>
	<div class="container-fluid">
		<h3>Search through this website</h3>
		<div class="search-box">
			<input class="form-control" type="search" placeholder="Search posts…" bind:value={query} />
		</div>
		<ul class="search-results">
			{#each results as post (post.slug)}
				<li>
					<a href={postUrl(post.slug)}>{post.title}</a>
					<span class="text-muted">{post.readingTime}</span>
				</li>
			{:else}
				<li>No results for “{query}”.</li>
			{/each}
		</ul>
	</div>

	<div class="container-fluid" style="margin-bottom: 12em">
		<br />
		<h3>Or Browse by Tag</h3>
		{#each data.tagGroups as group (group.slug)}
			<a class="badge badge-secondary" href={`/blog/tags/${group.slug}/`}>
				{group.tag}
				<span class="badge badge-light">{group.count}</span>
			</a>
		{/each}
	</div>
</ContentLayout>

<style>
	.search-box {
		max-width: 28rem;
		margin-bottom: 1rem;
	}
	.search-results {
		list-style: none;
		padding-left: 0;
	}
	.search-results li {
		padding: 0.35rem 0;
	}
	.search-results .text-muted {
		margin-left: 0.75rem;
		font-size: 0.85em;
	}
</style>
