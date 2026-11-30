(function () {
  "use strict";

  var search = document.getElementById("publication-search");
  var type = document.getElementById("publication-type");
  var year = document.getElementById("publication-year");
  var list = document.getElementById("publication-list");
  var count = document.getElementById("publication-count");
  var empty = document.getElementById("publication-empty");

  if (!search || !type || !year || !list || !count || !empty) return;

  var publications = Array.prototype.slice.call(
    list.querySelectorAll("[data-publication]")
  );
  var groups = Array.prototype.slice.call(
    list.querySelectorAll("[data-publication-group]")
  );

  function updateList() {
    var query = search.value.trim().toLowerCase();
    var selectedType = type.value;
    var selectedYear = year.value;
    var visible = 0;

    publications.forEach(function (publication) {
      var matchesQuery = !query || publication.dataset.search.indexOf(query) !== -1;
      var matchesType = !selectedType || publication.dataset.type === selectedType;
      var matchesYear = !selectedYear ||
        (selectedYear === "undated" ? !publication.dataset.year : publication.dataset.year === selectedYear);
      var show = matchesQuery && matchesType && matchesYear;

      publication.hidden = !show;
      if (show) visible += 1;
    });

    groups.forEach(function (group) {
      group.hidden = !group.querySelector("[data-publication]:not([hidden])");
    });

    count.textContent = "Showing " + visible + " of " + publications.length + " publications";
    empty.hidden = visible !== 0;
  }

  search.addEventListener("input", updateList);
  type.addEventListener("change", updateList);
  year.addEventListener("change", updateList);
  updateList();

  list.addEventListener("click", function (event) {
    var button = event.target.closest(".publication-cite");
    if (!button) return;

    var citation = button.getAttribute("data-citation") || "";
    var originalLabel = button.textContent;

    function copied(success) {
      button.textContent = success ? "Copied" : "Copy failed";
      window.setTimeout(function () {
        button.textContent = originalLabel;
      }, 1600);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(citation).then(function () {
        copied(true);
      }).catch(function () {
        copied(legacyCopy(citation));
      });
    } else {
      copied(legacyCopy(citation));
    }
  });

  function legacyCopy(text) {
    var input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    var success = false;
    try {
      success = document.execCommand("copy");
    } catch (error) {
      success = false;
    }
    document.body.removeChild(input);
    return success;
  }
}());
