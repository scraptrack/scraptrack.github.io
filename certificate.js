// Opens the DTI certificate on the page; without this the link opens the picture.
(function () {
  var view = document.getElementById("certView");
  var link = document.querySelector(".dti-pic");
  if (!view || !link || !view.showModal) return;
  var img = view.querySelector("img");
  link.addEventListener("click", function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (!img.src) img.src = img.dataset.src;
    view.showModal();
  });
  view.addEventListener("click", function (e) { if (e.target !== img) view.close(); });
})();
