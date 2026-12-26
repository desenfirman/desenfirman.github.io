<script>
	import ContentLayout from '#lib/components/ContentLayout.svelte';
	import Particles from '#lib/components/Particles.svelte';
	import Typewriter from '#lib/components/Typewriter.svelte';
	import TerminalTypewriter from '#lib/components/TerminalTypewriter.svelte';
	import { site, formatTitle } from '#lib/site/config.js';

	const heading = ['Hi,', { html: '<br>' }, "I'm Dese."];

	const summary = [
		'Freelance Software Engineer in Backend with less than 1 year experience',
		'Graduated from Universitas Brawijaya as Bachelor of Computer Science.',
		'During my college years, I took AI & Machine Learning interdisciplinary field.',
		'But, I also loved Web Development both front-end and back-end.',
		''
	];

	const infoHtml = `<ul style="list-style-type: none; padding-left: 3rem">
	<li>[</li>
	<li>&nbsp; "email": <a class="myinfo" href="mailto:desenfirman@gmail.com">"desenfirman@gmail.com"</a>,</li>
	<li>&nbsp; "twitter": <a class="myinfo" href="https://twitter.com/desenfirman">"@desenfirman"</a>,</li>
	<li>&nbsp; "linkedin": <a class="myinfo" href="https://www.linkedin.com/in/desenfirman/">"Dese Narfa Firmansyah"</a>,</li>
	<li>&nbsp; "github": <a class="myinfo" href="https://github.com/desenfirman">"desenfirman"</a>"</li>
	<li>]</li>
</ul>`;

	// The my_information.py source, typed like a fast typist before the
	// interpreter session plays.
	const pythonSource =
		'import some_db_connector as db \n\n' +
		'class MyInformation: \n' +
		"   conn = db.connect('SOMEHOST', 'guest', \n" +
		"               '*******', 'SOMEDATABASE') \n" +
		'   query = \'SELECT email, twitter, linkedin, \n' +
		'               github FROM user_table \n' +
		'               WHERE role="admin"\' \n\n' +
		'   def __init__(self): \n' +
		'      cursor = conn.cursor() \n' +
		'      cursor.execute(query) \n' +
		'      self.__result = cursor.fetchone() \n\n' +
		'   def getInformation(self): \n' +
		'      return self.__result \n\n';

	// Terminal-style intro: the source file is typed and saved, the editor
	// closes (panel clears), then the interactive session runs and the
	// contact info appears as output.
	const terminalSteps = [
		{ kind: 'code', text: pythonSource, charsPerTick: 3 },
		{ kind: 'out', text: ':qs\nSaved as my_information.py !\n' },
		{ kind: 'clear' },
		{ kind: 'cmd', prompt: '$ ', text: 'ipython' },
		{
			kind: 'out',
			text: `Python 3.x.x (default, ${new Date().toLocaleString()})\nIPython 7.x.x -- An enhanced Interactive Python.\n\n`
		},
		{ kind: 'cmd', prompt: 'In [1]: ', text: 'import my_information as my_i' },
		{ kind: 'cmd', prompt: 'In [2]: ', text: 'my_info = my_i.MyInformation()' },
		{ kind: 'cmd', prompt: 'In [3]: ', text: 'print(my_info.getInformation())' },
		{ kind: 'html', html: infoHtml }
	];
</script>

<svelte:head>
	<title>{formatTitle()}</title>
	<meta name="description" content={site.description} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={site.title} />
	<meta property="og:description" content={site.description} />
</svelte:head>

<div class="home-bg">
	<Particles />
	<div class="container">
		<div class="row">
			<div class="col-lg-7 col-md-7 pt-3">
				<div class="container-fluid">
					<h1 class="typewriter h1-typewriter">
						<Typewriter segments={heading} typeSpeed={50} typeSpeedVariance={25} timeBeforeSwitch={600} />
					</h1>
					<h3 class="typewriter h3-typewriter">
						<Typewriter segments={summary} repeat typeSpeed={45} typeSpeedVariance={30} />
					</h3>
				</div>
			</div>
			<div class="col-lg-5 pt-3">
				<div class="container-fluid">
					<TerminalTypewriter steps={terminalSteps} />
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.home-bg {
		position: relative;
		min-height: 100vh;
		background-color: #1c3b59;
		/* NOTE: no negative z-index here — it would paint the whole panel
		   behind .main-body, which then swallows every click (the contact
		   links became unclickable). The canvas stays behind the content via
		   z-index below instead. */
	}
	.home-bg :global(.container) {
		position: relative;
		z-index: 1;
	}
</style>
