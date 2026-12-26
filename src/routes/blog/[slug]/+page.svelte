<script>
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import PostListItem from '#lib/components/PostListItem.svelte';
	import HLine from '#lib/components/HLine.svelte';
	import Pager from '#lib/components/Pager.svelte';
	import Disqus from '#lib/components/Disqus.svelte';
	import { site, formatTitle } from '#lib/site/config.js';
	import { formatDate, postUrl } from '#lib/site/utils.js';

	let { data } = $props();

	const pageTitle = $derived(data.kind === 'post' ? data.post.title : 'Blog');
	const description = $derived(
		data.kind === 'post'
			? data.post.excerpt
			: `All blog posts by Dese Narfa Firmansyah — page ${data.page} of ${data.totalPages}.`
	);
	const truncated = (title) => (title.length < 25 ? title : title.substring(0, 25) + ' …');
</script>

<svelte:head>
	<title>{formatTitle(pageTitle)}</title>
	<meta name="description" content={description} />
	{#if data.kind === 'post'}
		<meta property="og:type" content="article" />
		<meta property="og:title" content={pageTitle} />
		<meta property="og:description" content={description} />
		<meta property="article:published_time" content={data.post.date} />
		<meta name="twitter:card" content="summary_large_image" />
	{/if}
</svelte:head>

{#if data.kind === 'post'}
	<ContentLayout
		breadcrumbItems={[
			{ link: '/blog', name: 'Blog' },
			{ link: postUrl(data.post.slug), name: data.post.title }
		]}
	>
		<div class="container-fluid">
			<main>
				<p class="time">Written on <time>{formatDate(data.post.date)}</time></p>
				<p class="rd-t">{data.post.readingTime}</p>
				<h1>{data.post.title}</h1>
				<HLine />
				<article class="text-body">
					<!-- build-time rendered markdown (unified pipeline) -->
					{@html data.html}
				</article>
				<div class="container-fluid" style="margin-top: 4rem">
					{#each data.post.tags as tag, i (tag)}
						<a class="badge badge-dark" href={`/blog/tags/${data.post.tagSlugs[i]}/`}>{tag}</a>
					{/each}
				</div>
				<HLine />
				<ul class="prev-next">
					<li>
						{#if data.previous}
							<a class="btn btn-link" rel="prev" href={postUrl(data.previous.slug)}>« {truncated(data.previous.title)}</a>
						{/if}
					</li>
					<li>
						{#if data.next}
							<a class="btn btn-link" rel="next" href={postUrl(data.next.slug)}>{truncated(data.next.title)} »</a>
						{/if}
					</li>
				</ul>
				<HLine />
				<div class="container-fluid">
					{#key data.post.slug}
						<Disqus
							pageUrl={`${site.url}${postUrl(data.post.slug)}`}
							identifier={postUrl(data.post.slug)}
							title={data.post.title}
						/>
					{/key}
				</div>
			</main>
		</div>
	</ContentLayout>
{:else}
	<ContentLayout breadcrumbItems={[{ link: '/blog', name: 'Blog' }]}>
		<div class="container">
			{#each data.posts as post (post.slug)}
				<PostListItem {post} />
			{/each}
			<Pager page={data.page} totalPages={data.totalPages} basePath="/blog" />
		</div>
	</ContentLayout>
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
