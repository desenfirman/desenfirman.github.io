<script>
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import PostListItem from '#lib/components/PostListItem.svelte';
	import HLine from '#lib/components/HLine.svelte';
	import Pager from '#lib/components/Pager.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Posts tagged “{data.tag}” — Page {data.page}</title>
	<meta
		name="description"
		content={`Blog posts tagged ${data.tag} by Dese Narfa Firmansyah — page ${data.page} of ${data.totalPages}.`}
	/>
</svelte:head>

<ContentLayout breadcrumbItems={[{ link: '/blog', name: 'Blog' }]}>
	<div class="container">
		<h5>List of posts by tag: {data.tag}</h5>
		<HLine />
		{#each data.posts as post (post.slug)}
			<PostListItem {post} />
		{/each}
		<Pager page={data.page} totalPages={data.totalPages} basePath={`/blog/tags/${data.slug}`} />
	</div>
</ContentLayout>
