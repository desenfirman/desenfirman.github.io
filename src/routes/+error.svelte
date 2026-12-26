<script>
	import { page } from '$app/state';
	import PageFooter from '#lib/components/PageFooter.svelte';
	import { site, formatTitle } from '#lib/site/config.js';

	// Old 404 page pulled a random meme from meme-api.herokuapp.com.
	// That Heroku free-tier app is long gone, so the request is best-effort
	// and the page looks fine without it.
	let memeUrl = $state('');

	$effect(() => {
		let alive = true;
		fetch('https://meme-api.com/gimme')
			.then((r) => (r.ok ? r.json() : null))
			.then((json) => {
				if (alive && json?.url) memeUrl = json.url;
			})
			.catch(() => {});
		return () => {
			alive = false;
		};
	});
</script>

<svelte:head>
	<title>{formatTitle('Page not found')}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if page.status === 404}
	<div class="error-page">
		<div class="container" style="margin-top: 8vw; margin-bottom: 6vw">
			<div class="row">
				<div class="col-md-4 offset-md-2 col-lg-4 offset-lg-2" style="margin-bottom: 6vw">
					<h1 style="margin-top: 3vw">four. zero. four.</h1>
					<p>Sorry, we can’t find that page that you’re looking for. You can try again by going back to the homepage.</p>
					<a href="/" class="btn btn-info">Back to Homepage</a>
				</div>

				{#if memeUrl}
					<div class="col-md-3 offset-md-1 col-lg-3 offset-lg-1">
						<p>But, don't be sad. Here a random meme for you ;)</p>
						<img src={memeUrl} alt="A random meme" class="img-fluid" style="max-height: 18rem" />
					</div>
				{/if}
			</div>
		</div>
		<div class="footer-slot">
			<PageFooter />
		</div>
	</div>
{:else}
	<div class="error-page">
		<div class="container" style="margin-top: 10vw">
			<h1>{page.status}</h1>
			<p>{page.error?.message}</p>
			<a href="/" class="btn btn-info">Back to Homepage</a>
		</div>
		<div class="footer-slot">
			<PageFooter />
		</div>
	</div>
{/if}

<style>
	.error-page {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
	.footer-slot {
		margin-top: auto;
	}
</style>
