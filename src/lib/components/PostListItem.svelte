<script>
	import Divider from './Divider.svelte';
	import { formatDate, postUrl } from '#lib/site/utils.js';

	/** @type {{ slug: string, title: string, date: string, readingTime: string, excerpt: string }} */
	let { post } = $props();
</script>

<div class="row">
	<div class="container-fluid" style="margin-bottom: 1em; margin-top: 1em">
		<p class="time">Written on <time>{formatDate(post.date)}</time></p>
		<h1><a href={postUrl(post.slug)}>{post.title}</a></h1>
		<p class="rd-t">{post.readingTime}</p>
		<p class="text-body" style="margin-top: 0.75em">{post.excerpt}</p>
		<div class="col d-flex justify-content-end">
			<a class="btn btn-link float-right" href={postUrl(post.slug)}>Keep Reading</a>
		</div>
	</div>
	<Divider />
</div>
