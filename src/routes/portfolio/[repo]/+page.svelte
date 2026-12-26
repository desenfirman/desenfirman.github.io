<script>
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import HLine from '#lib/components/HLine.svelte';
	import Disqus from '#lib/components/Disqus.svelte';
	import { site, formatTitle } from '#lib/site/config.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>{formatTitle(data.repo.name)}</title>
	<meta name="description" content={`README and repository details of ${data.repo.name}.`} />
	<meta property="og:type" content="article" />
</svelte:head>

<ContentLayout
	breadcrumbItems={[
		{ link: '/portfolio', name: 'Portfolio' },
		{ link: `/portfolio/${data.repo.name}/`, name: data.repo.name }
	]}
>
	<div class="container-fluid">
		<main>
			<table class="detail">
				<tbody>
					<tr><td>Repository Name</td><td>:</td><td>{data.repo.name}</td></tr>
					<tr><td>Created At</td><td>:</td><td>{data.repo.createdAt}</td></tr>
					<tr><td>Last Commit</td><td>:</td><td>{data.repo.pushedAt}</td></tr>
					<tr><td>Language</td><td>:</td><td>{data.repo.language}</td></tr>
					<tr><td>License</td><td>:</td><td>{data.repo.license}</td></tr>
					<tr><td>Forked Repository</td><td>:</td><td>{data.repo.forked}</td></tr>
					<tr><td>Description</td><td>:</td><td>{data.repo.description}</td></tr>
				</tbody>
			</table>

			<HLine />
			<div class="alert alert-info" role="alert">
				You are now viewing README.md's repository, -
				<a href={data.repo.htmlUrl} target="_blank" rel="noopener noreferrer">View repo on GitHub</a>
			</div>
			<HLine />
			<article class="text-body" style="margin-bottom: 6rem">
				<!-- README is fetched from github.com at build time and rendered with the site's own markdown pipeline -->
				{@html data.readmeHtml}
			</article>
			<HLine />
			{#key data.repo.name}
				<Disqus pageUrl={`${site.url}/portfolio/${data.repo.name}/`} identifier={`/portfolio/${data.repo.name}/`} title={data.repo.name} />
			{/key}
		</main>
	</div>
</ContentLayout>
