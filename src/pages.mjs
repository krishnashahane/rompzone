const REPO = 'https://github.com/krishnashahane/rompzone'

export const pages = [
  {
    slug: 'about', title: 'About', description: 'What rompzone is, who makes it and how the games are made.',
    body: `<p>rompzone is a small collection of free games that run in your browser. There is nothing to install and no account to make. Pick a game and play.</p>
<h2>How the games are made</h2>
<p>Every game here was made for this site. The rules, code, artwork and sounds are our own, and we do not copy or embed other people's games. We would rather have a few games that work well than hundreds that do not.</p>
<h2>What we try to do</h2>
<ul><li>Every game works with touch, mouse and keyboard.</li><li>Games pause when you leave the tab.</li><li>No game depends on sound or on telling colours apart.</li><li>Your best scores stay on your own device.</li></ul>
<h2>Who makes it</h2>
<p>rompzone is made by Krishna Shahane. The code is public on <a href="${REPO}">GitHub</a>.</p>`,
  },
  {
    slug: 'contact', title: 'Contact', description: 'Report a problem, suggest an idea or raise a copyright concern.',
    body: `<p>The best way to reach us is to <a href="${REPO}/issues/new">open an issue on GitHub</a>. You need a free GitHub account, and issues are public, so please leave out personal details.</p>
<h2>Something is broken</h2>
<p>Tell us which game it was, what happened, and which device and browser you were using.</p>
<h2>Copyright</h2>
<p>If you think something here uses your work, tell us what it is and where you saw it. We will look into it and remove anything that should not be here.</p>
<h2>Security</h2>
<p>If you find a security problem, please <a href="${REPO}/security/advisories/new">report it privately</a> and not in a public issue.</p>`,
  },
  {
    slug: 'privacy', title: 'Privacy policy', description: 'What rompzone stores, what it does not, and what would change if we show ads.',
    body: `<p>Last updated: 27 December 2026</p>
<p>rompzone has no accounts, and we do not ask for your name, email address or any other personal details.</p>
<h2>What stays on your device</h2>
<p>Your browser keeps your best scores, your progress in Honey Works and Past Paws, your best laps in Marmalade Drift, your sound, speed and colour choices, whether your device needs the flat version of the 3D games, your favorites, your daily streak, your daily quests and the lanterns on your island, which games you have opened and the games you played recently. Your browser also keeps a copy of games you have opened, so they work without a connection. This uses local storage, not cookies, and it is never sent to us. You can delete it here, or by clearing this site's data in your browser.</p>
<p><button type="button" class="button" id="forget">Delete my saved data</button> <span id="forget-done" role="status"></span></p>
<h2>Hosting</h2>
<p>The site is hosted by Vercel. Like any web host, it receives technical details with each request, such as your IP address, browser type and the page you asked for. It uses them to deliver the site and keep it secure. See <a href="https://vercel.com/legal/privacy-policy">Vercel's privacy policy</a>.</p>
<h2>Advertising</h2>
<p>rompzone does not show ads today, and it sets no advertising cookies. We may use Google AdSense in future to pay for the site. We will update this page before that happens. If we do:</p>
<ul><li>Third-party vendors, including Google, would use cookies to serve ads based on your earlier visits to this site or other sites.</li><li>Google's advertising cookies let Google and its partners do this.</li><li>You could turn off personalised ads in <a href="https://adssettings.google.com">Google Ads Settings</a>, or at <a href="https://www.aboutads.info/choices/">aboutads.info</a>.</li><li>Where the law requires it, we would ask for your consent first.</li></ul>
<p>Google explains <a href="https://policies.google.com/technologies/partner-sites">how it uses information from sites that use its services</a>.</p>
<h2>Children</h2>
<p>The games suit most ages. We do not knowingly collect personal information from children, or from anyone else.</p>
<h2>Questions</h2>
<p>Use the <a href="/contact">contact page</a>.</p>`,
  },
  {
    slug: 'terms', title: 'Terms of use', description: 'The simple rules for using rompzone.',
    body: `<p>Last updated: 27 December 2026</p>
<p>By using rompzone you agree to these terms. If you do not agree, please do not use the site.</p>
<h2>Playing</h2>
<p>The games are free for you to play for personal enjoyment. Please do not try to break, overload or misuse the site.</p>
<h2>Our work</h2>
<p>The rompzone name, games, artwork and text belong to rompzone. Being able to read the code does not give you permission to republish it. Ask us first through the <a href="/contact">contact page</a>.</p>
<h2>No guarantees</h2>
<p>We work to keep the games running, but the site comes as it is. Games may change or go away, and saved scores can be lost if your browser clears them. As far as the law allows, we are not responsible for losses that come from using the site.</p>
<h2>Links</h2>
<p>Some pages link to other websites. We do not control them and are not responsible for what they contain.</p>
<h2>Changes</h2>
<p>If we change these terms, we will update the date at the top of this page.</p>`,
  },
]
