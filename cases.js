/* Client videos. Put the files in assets/videos/ and list them here; the section appears on its own.
   Example: { src: 'assets/videos/reel-1.mp4', title: 'Product reel' } */
(() => {
  const VIDEOS = [];
  const section = document.querySelector('#videos');
  const preview = new URLSearchParams(location.search).has('preview');
  if (!section || (!VIDEOS.length && !preview)) return;
  const grid = section.querySelector('.vids');
  (VIDEOS.length ? VIDEOS : [{}, {}, {}]).forEach(v => {
    const box = document.createElement('figure');
    if (v.src) {
      const video = document.createElement('video');
      Object.assign(video, { src: v.src, controls: true, preload: 'metadata', playsInline: true });
      const cap = document.createElement('figcaption');
      cap.textContent = v.title;
      box.append(video, cap);
    } else {
      box.innerHTML = '<div class="vid-empty"><b>▶</b>Your video goes here</div>';
    }
    grid.append(box);
  });
  section.hidden = false;
})();
