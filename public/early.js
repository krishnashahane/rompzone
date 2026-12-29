// Runs before the first paint, so the saved row does not push the page down later.
try { if (JSON.parse(localStorage.getItem('rompzone:recent'))?.length) document.documentElement.classList.add('has-recent') } catch { /* storage is off */ }
