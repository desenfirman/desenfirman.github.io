<script>
	import { toLocalTime } from '#lib/site/utils.js';

	/**
	 * @type {{
	 *   name: string,
	 *   description?: string | null,
	 *   lastUpdate: string,
	 *   thumbnailUrl?: string | null
	 * }}
	 */
	let { name, description = null, lastUpdate, thumbnailUrl = null } = $props();

	const LIMIT = 160;
	const text = $derived(description ?? 'No description available');
</script>

<div class="col-xl-6 col-lg-6 col-md-6" style="margin-bottom: 1.75rem">
	<div class="card h-100">
		<img class="card-img-top" src={thumbnailUrl || 'https://placehold.co/640x320'} alt={name} />
		<div class="card-body">
			<h5 class="card-title">{name}</h5>
			<h6 class="card-subtitle mb-2 text-muted">Last commit: {toLocalTime(lastUpdate)}</h6>
			<p class="card-text" style="min-height: 7rem">
				{text.length <= LIMIT ? text : text.substring(0, LIMIT) + '…'}
			</p>
			<a class="btn btn-outline-primary float-right" href={`/portfolio/${name}/`}>Open README.md</a>
		</div>
	</div>
</div>
