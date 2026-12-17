// The ad plays while it is on screen and pauses when it scrolls away.
// It tries with sound first. Browsers that block that get it muted, and the
// sound then turns on with the visitor's first tap, click or key on the page.
(function () {
  var v = document.getElementById("ad"), btn = document.getElementById("soundOn");
  if (!v || !btn || !("IntersectionObserver" in window)) return;
  var ours = false;          // the next play/pause event comes from this script
  var starting = false;      // a play() is in flight
  var stoppedByUser = false; // the visitor paused it: don't start it again
  var userMuted = false;     // the visitor muted it: don't unmute it again
  var soundBlocked = false;  // the browser refused sound until a tap
  var expectMuted = v.muted; // what this script last set, to spot the visitor's own changes

  function setMuted(m) { expectMuted = m; v.muted = m; }
  function showButton() { btn.hidden = !(v.muted && !v.paused && !userMuted); }

  function start() {
    if (starting) return;
    starting = true;
    ours = true;
    setMuted(userMuted || soundBlocked);
    var p = v.play();
    if (!p || !p.then) { starting = false; return; }
    p.then(function () { starting = false; }, function () {
      if (v.muted) { starting = false; ours = false; return; }
      soundBlocked = true;
      setMuted(true);
      ours = true;
      v.play().then(function () { starting = false; }, function () { starting = false; ours = false; });
    });
  }

  // Any tap, click or key on the page lets the browser play sound: turn it on,
  // and if that tap was on the video itself (which toggles play), keep it playing.
  var unlockedAt = 0;
  function unlock() {
    soundBlocked = false;
    if (!userMuted && v.muted && expectMuted) {
      setMuted(false);
      v.volume = 1;
      unlockedAt = Date.now();
    }
    showButton();
  }
  ["pointerdown", "keydown", "touchend"].forEach(function (t) {
    document.addEventListener(t, unlock, true);
  });

  new IntersectionObserver(function (entries) {
    var e = entries[entries.length - 1];
    var onScreen = e.isIntersecting && e.intersectionRatio >= 0.6;
    if (onScreen) {
      if (v.paused && !stoppedByUser && !v.ended) start();
    } else if (!v.paused) {
      ours = true;
      v.pause();
    }
  }, { threshold: [0, 0.6] }).observe(v);

  v.addEventListener("pause", function () {
    if (!ours && !v.ended && Date.now() - unlockedAt < 800) {
      // The tap that turned the sound on also paused it: carry on, now with sound.
      ours = true;
      v.play().catch(function () { ours = false; });
      return;
    }
    if (!ours && !v.ended) stoppedByUser = true;
    ours = false;
    showButton();
  });
  v.addEventListener("play", function () {
    if (!ours) stoppedByUser = false;
    ours = false;
    showButton();
  });
  v.addEventListener("volumechange", function () {
    if (v.muted !== expectMuted) { userMuted = v.muted; expectMuted = v.muted; }
    showButton();
  });
  btn.addEventListener("click", function () {
    userMuted = false;
    soundBlocked = false;
    setMuted(false);
    v.volume = 1;
    if (v.paused) v.play();
    showButton();
  });
})();
