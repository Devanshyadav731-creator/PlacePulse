const searchInput = document.querySelector("#place-search");
const searchForm = document.querySelector(".place-search");
const categoryButtons = [...document.querySelectorAll("[data-category]")];
const placeCards = [...document.querySelectorAll(".explore-card")];
const resultsCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const clearButtons = [...document.querySelectorAll("[data-clear-filters]")];

if (searchInput && resultsCount && emptyState) {
  let selectedCategory = "all";

  const updatePlaces = () => {
    const searchTerm = searchInput.value.trim().toLocaleLowerCase();
    let visibleCount = 0;

    for (const card of placeCards) {
      const matchesName = card.dataset.placeName.includes(searchTerm);
      const matchesCategory =
        selectedCategory === "all" || card.dataset.category === selectedCategory;
      const isVisible = matchesName && matchesCategory;

      card.hidden = !isVisible;
      visibleCount += Number(isVisible);
    }

    resultsCount.textContent =
      visibleCount === placeCards.length && searchTerm === "" && selectedCategory === "all"
        ? `Showing ${visibleCount} fictional demo places`
        : `${visibleCount} matching ${visibleCount === 1 ? "place" : "places"}`;
    emptyState.hidden = visibleCount > 0;

    const filtersAreActive = searchTerm !== "" || selectedCategory !== "all";
    for (const button of clearButtons) {
      button.disabled = !filtersAreActive;
    }
  };

  searchInput.addEventListener("input", updatePlaces);
  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      updatePlaces();
    });
  }

  for (const button of categoryButtons) {
    button.addEventListener("click", () => {
      selectedCategory = button.dataset.category;
      for (const categoryButton of categoryButtons) {
        categoryButton.setAttribute(
          "aria-pressed",
          String(categoryButton === button),
        );
      }
      updatePlaces();
    });
  }

  for (const button of clearButtons) {
    button.addEventListener("click", () => {
      searchInput.value = "";
      selectedCategory = "all";

      for (const categoryButton of categoryButtons) {
        categoryButton.setAttribute(
          "aria-pressed",
          String(categoryButton.dataset.category === "all"),
        );
      }

      updatePlaces();
      searchInput.focus();
    });
  }
}
