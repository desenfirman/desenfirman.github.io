<script>
	import HLine from './HLine.svelte';

	/** @type {{ items: { link: string, name: string }[] }} */
	let { items } = $props();

	const LIMIT = 20;
</script>

<!-- Same DOM as Gatsby's BreadcrumbNav: <Row><nav class="container">… -->
<div class="row">
	<nav id="breadcrumb-nav" class="container" aria-label="breadcrumb">
		<div class="d-flex justify-content-end">
			<ol class="breadcrumb">
				<li class="breadcrumb-item"><a href="/">Home</a></li>
				{#each items as item, i (item.link)}
					<li class={'breadcrumb-item' + (i === items.length - 1 ? ' active' : '')}>
						<a href={item.link}>
							{item.name.length < LIMIT ? item.name : item.name.substring(0, LIMIT) + '…'}
						</a>
					</li>
				{/each}
			</ol>
		</div>
		<HLine wLove />
	</nav>
</div>
