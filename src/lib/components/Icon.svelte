<script>
	import { FontAwesomeIcon } from '@fortawesome/svelte-fontawesome';
	import { icons } from '#lib/site/icons.js';

	/** @type {{ name: string, fixedWidth?: boolean }} */
	let { name, fixedWidth = true } = $props();
</script>

<FontAwesomeIcon icon={icons[name]} fixedWidth={fixedWidth} />
