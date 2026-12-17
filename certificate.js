// Opens the DTI certificate on the page; without this the links open the picture.
(function () {
  var view = document.getElementById("certView");
  var links = document.querySelectorAll(".dti-pic");
  if (!view || !links.length || !view.showModal) return;
  var img = view.querySelector("img");
  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      if (!img.src) img.src = img.dataset.src;
      view.showModal();
    });
  });
  view.addEventListener("click", function (e) { if (e.target !== img) view.close(); });
})();
