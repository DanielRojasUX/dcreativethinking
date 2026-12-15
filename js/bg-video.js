/* Background video fallback. iPhones in Low Power Mode refuse to autoplay any
   video, even muted ones, and draw a play button instead. When that happens the
   video is replaced by a light animated image, which that mode does not block.
   Markup: <video data-motion="file.webp" data-motion-pos="50% 50%">. Phones and
   portrait tablets only; reduced motion keeps the still poster. */
(function () {
  "use strict";
  var videos = Array.prototype.slice.call(document.querySelectorAll("video[data-motion]"));
  if (!videos.length || !window.matchMedia("(max-width: 900px)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function swap(video) {
    if (video._swapped) return;
    video._swapped = true;
    var img = new Image();
    img.className = video.className;
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    if (video.getAttribute("data-motion-pos")) img.style.objectPosition = video.getAttribute("data-motion-pos");
    /* the poster stays until the animation is ready, so the area is never blank */
    img.onload = function () {
      video.parentNode.insertBefore(img, video);
      video.style.display = "none";
      video.dispatchEvent(new CustomEvent("motionswap", { detail: img }));
    };
    img.src = video.getAttribute("data-motion");
  }

  function check(video) {
    /* the closing video has no source until it is near, so ask with what it will use */
    Array.prototype.forEach.call(video.querySelectorAll("source[data-src]"), function (s) {
      if (!s.src) s.src = s.getAttribute("data-src");
    });
    video.muted = true;
    var p = video.play();
    if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") swap(video); });
  }

  videos.forEach(function (video) {
    if (video.hasAttribute("autoplay") || !("IntersectionObserver" in window)) { check(video); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { io.disconnect(); check(video); } });
    }, { rootMargin: "300px 0px" });
    io.observe(video);
  });
})();
