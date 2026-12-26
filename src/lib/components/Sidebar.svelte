<script>
	import Icon from './Icon.svelte';
	import { site } from '#lib/site/config.js';
	import { page } from '$app/state';

	let headerOpen = $state(false);

	// The old site remounted the sidebar on every page, so the menu always
	// closed when navigating. The layout persists here, so close it on
	// route change instead.
	$effect(() => {
		void page.url.pathname;
		headerOpen = false;
	});

	const isActive = (path) => (path === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(path));
</script>

<div class={headerOpen ? 'header-visible' : ''}>
	<div id="header">
		<div class="top">
			<div class="nav">
				<ul>
					<li>
						<a
							id="menu"
							href="#menu"
							onclick={(e) => {
								e.preventDefault();
								headerOpen = !headerOpen;
							}}
						>
							<Icon name="bars" /><span id="bar-text">{site.shortTitle}</span>
						</a>
					</li>
					<li>
						<a href="/search/" class:active={isActive('/search')}>
							<Icon name="search" /><span>Search</span>
						</a>
					</li>
				</ul>
			</div>
			<nav class="nav">
				<ul>
					{#each site.nav as item (item.path)}
						<li>
							<a href={item.path} class:active={isActive(item.path)}>
								<Icon name={item.icon} /><span class="isToggle">{item.name}</span>
							</a>
						</li>
					{/each}
				</ul>
			</nav>
		</div>
	</div>
</div>
