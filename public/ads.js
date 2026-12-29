// Ask for an ad only where one is visible, once per page view.
for (const unit of document.querySelectorAll('.adsbygoogle')) {
  if (unit.offsetParent) (window.adsbygoogle = window.adsbygoogle || []).push({})
}
