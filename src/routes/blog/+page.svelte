<script>
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import PostListItem from '#lib/components/PostListItem.svelte';
	import HLine from '#lib/components/HLine.svelte';
	import Pager from '#lib/components/Pager.svelte';
	import { formatTitle } from '#lib/site/config.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>{formatTitle('Blog')}</title>
	<meta name="description" content="All blog posts by Dese Narfa Firmansyah." />
</svelte:head>

<ContentLayout breadcrumbItems={[{ link: '/blog', name: 'Blog' }]}>
	<div class="container">
		{#each data.posts as post (post.slug)}
			<PostListItem {post} />
		{/each}
		<Pager page={data.page} totalPages={data.totalPages} basePath="/blog" />
	</div>
</ContentLayout>
