// Shows owner ratings that the ScrapTrack team put on the website (Admin).
// Three or more slide by in a loop; it stops on hover, with the button, and
// for visitors who asked for less motion. Hidden when there are none.
(function () {
  var box = document.getElementById("ratings");
  if (!box || !window.fetch) return;
  fetch(box.dataset.api + "/rest/v1/rpc/site_ratings", {
    method: "POST",
    headers: { apikey: box.dataset.key, "Content-Type": "application/json" },
    body: "{}"
  }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.ratings || !d.ratings.length) return;
    function stars(n) {
      var p = document.createElement("p");
      p.className = "stars";
      p.setAttribute("aria-label", n + " out of 5 stars");
      for (var i = 1; i <= 5; i++) {
        var s = document.createElement("span");
        s.textContent = "\u2605";
        if (i > n) s.className = "off";
        s.setAttribute("aria-hidden", "true");
        p.appendChild(s);
      }
      return p;
    }
    function card(r) {
      var li = document.createElement("li");
      li.appendChild(stars(r.stars));
      if (r.comment) {
        var q = document.createElement("blockquote");
        q.textContent = r.comment;
        li.appendChild(q);
      }
      var who = document.createElement("p");
      who.className = "by";
      var shop = document.createElement("strong");
      shop.textContent = r.shop;
      who.appendChild(shop);
      var day = new Date(r.at + "T00:00:00");
      who.appendChild(document.createTextNode(" \u00b7 " + day.toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })));
      li.appendChild(who);
      return li;
    }
    var avg = Number(d.average) || 0;
    document.getElementById("ratingsAvg").textContent = avg.toFixed(1);
    document.getElementById("ratingsStars").replaceWith(stars(Math.round(avg)));
    document.getElementById("ratingsCount").textContent =
      "out of 5, from " + d.count + " " + (d.count === 1 ? "owner" : "owners");
    var list = document.getElementById("ratingsList");
    var shown = d.ratings.slice(0, 12);
    shown.forEach(function (r) { list.appendChild(card(r)); });
    box.hidden = false;

    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (shown.length < 3 || still) return;
    var lane = document.getElementById("ratingsLane");
    lane.classList.add("moving");
    list.classList.remove("swipe-sm");
    // Repeat the cards until one round is wider than the lane, then copy that
    // round once more so the loop has no gap. Copies are hidden from readers.
    var round = [].slice.call(list.children);
    while (list.scrollWidth < lane.clientWidth + 400) {
      round.forEach(function (li) { var c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); list.appendChild(c); });
    }
    [].slice.call(list.children).forEach(function (li) {
      var c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); list.appendChild(c);
    });
    list.style.setProperty("--loop", Math.round(list.scrollWidth / 2 / 45) + "s");
    var btn = document.getElementById("ratingsPause");
    btn.hidden = false;
    btn.addEventListener("click", function () {
      var paused = lane.classList.toggle("paused");
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      btn.setAttribute("aria-label", paused ? "Play ratings" : "Pause ratings");
    });
  }).catch(function () {});
})();
