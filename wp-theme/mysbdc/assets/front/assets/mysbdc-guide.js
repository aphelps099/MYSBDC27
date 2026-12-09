/* MySBDC guide page: the tour video plays only while it is on screen, and not at all for
   visitors who ask for reduced motion (they get the still and the player's own controls). */
(function () {
  var video = document.querySelector('.mg-tour-video');
  if (!video) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
    video.controls = true;
    return;
  }
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      else video.pause();
    });
  }, { threshold: 0.25 }).observe(video);
})();
