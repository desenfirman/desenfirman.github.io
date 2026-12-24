<script>
	import Breadcrumb from './Breadcrumb.svelte';
	import PageFooter from './PageFooter.svelte';

	/** @type {{ breadcrumbItems?: { link: string, name: string }[], children?: import('svelte').Snippet }} */
	let { breadcrumbItems = [], children } = $props();
</script>

<!-- The sidebar lives in the root layout; rendering it here too would
     duplicate it (visible on mobile since the header is sticky there). -->

<div class="container">
	<div class="row">
		<div class="col-md-10 offset-md-1 col-lg-8 offset-lg-2">
			<div class="container-fluid">
				{#if breadcrumbItems.length}
					<Breadcrumb items={breadcrumbItems} />
				{/if}
				<div class="row">
					{@render children?.()}
				</div>
			</div>
		</div>
	</div>
</div>

<PageFooter />
