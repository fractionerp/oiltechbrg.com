const librarySearchForm = document.querySelector(".brand-library-search");
const libraryQuery = document.querySelector("#library-query");
const libraryContent = document.querySelector("#library-page-content");
const libraryResults = document.querySelector("#library-search-results");
const librarySearchStatus = document.querySelector(".brand-library-search-status");
const libraryTopics = document.querySelector(".brand-library-topics");
const compactLibrary = window.matchMedia("(max-width: 52em)");

function normaliseLibraryText(text) {
  return text.toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\bwhite metal\b/g, "whitemetal");
}

const libraryEntries = Array.from(libraryResults.querySelectorAll("[data-library-keywords]"), (element) => ({
  element,
  text: normaliseLibraryText(element.textContent + " " + element.dataset.libraryKeywords),
}));

function renderLibrarySearch() {
  const query = normaliseLibraryText(libraryQuery.value);
  libraryContent.hidden = Boolean(query);
  libraryResults.hidden = !query;

  if (!query) {
    librarySearchStatus.textContent = "";
    return;
  }

  const terms = query.split(" ");
  let matches = 0;
  for (const { element, text } of libraryEntries) {
    const matched = terms.every((term) => text.includes(term));
    element.hidden = !matched;
    if (matched) matches += 1;
  }

  const count = matches === 1 ? "1 result" : `${matches} results`;
  librarySearchStatus.textContent = matches ? count : "No results. Try a bearing type, material or failure mode.";
}

function setLibraryTopicsDisclosure() {
  libraryTopics.open = !compactLibrary.matches;
}

libraryQuery.addEventListener("input", renderLibrarySearch);
librarySearchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  renderLibrarySearch();
  if (!libraryResults.hidden) libraryResults.querySelector("h2").focus();
});
libraryResults.querySelector(".brand-library-clear").addEventListener("click", () => {
  libraryQuery.value = "";
  renderLibrarySearch();
  libraryQuery.focus();
});
compactLibrary.addEventListener("change", setLibraryTopicsDisclosure);
window.addEventListener("pageshow", renderLibrarySearch);
setLibraryTopicsDisclosure();
librarySearchForm.hidden = false;
renderLibrarySearch();
