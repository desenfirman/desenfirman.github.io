<script>
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import HLine from '#lib/components/HLine.svelte';
	import Disqus from '#lib/components/Disqus.svelte';
	import { site } from '#lib/site/config.js';
	import { formatDate } from '#lib/site/utils.js';

	let { data } = $props();

	const pageTitle = $derived(data.post.title);
	const description = $derived(data.post.excerpt);
	const truncated = (title) => (title.length < 25 ? title : title.substring(0, 25) + ' …');
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={description} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={description} />
	<meta property="article:published_time" content={data.post.date} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<ContentLayout
	breadcrumbItems={[
		{ link: '/blog', name: 'Blog' },
		{ link: `/blog/${data.post.slug}/`, name: data.post.title }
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
					<a class="badge badge-dark" href={`/blog/tags/${data.post.tagKebabs[i]}/`}>{tag}</a>
				{/each}
			</div>
			<HLine />
			<ul class="prev-next">
				<li>
					{#if data.previous}
						<a class="btn btn-link" rel="prev" href={`/blog/${data.previous.slug}/`}>« {truncated(data.previous.title)}</a>
					{/if}
				</li>
				<li>
					{#if data.next}
						<a class="btn btn-link" rel="next" href={`/blog/${data.next.slug}/`}>{truncated(data.next.title)} »</a>
					{/if}
				</li>
			</ul>
			<HLine />
			<div class="container-fluid">
				{#key data.post.slug}
					<Disqus pageUrl={`${site.url}/blog/${data.post.slug}/`} identifier={`/blog/${data.post.slug}/`} title={data.post.title} />
				{/key}
			</div>
		</main>
	</div>
</ContentLayout>

<style>
	.prev-next {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		list-style: none;
		padding: 0;
	}
</style>
