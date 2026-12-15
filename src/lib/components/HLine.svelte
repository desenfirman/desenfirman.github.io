<script>
	/** @type {{ wLove?: boolean }} */
	let { wLove = false } = $props();
</script>

<hr class={'style2' + (wLove ? ' w-love' : '')} />
