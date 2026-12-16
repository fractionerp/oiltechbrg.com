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

const resultList = libraryResults.querySelector("[data-index]");
let libraryEntries;
let loadingIndex = false;

async function loadLibraryIndex() {
  if (loadingIndex || libraryEntries) return;
  loadingIndex = true;
  try {
    const response = await fetch(resultList.dataset.index);
    if (!response.ok) throw new Error("Library index unavailable");
    const entries = await response.json();
    libraryEntries = entries.map(({ title, url, description, keywords }) => {
      const element = document.createElement("li");
      const link = document.createElement("a");
      link.href = url;
      const heading = document.createElement("strong");
      heading.textContent = title;
      const summary = document.createElement("span");
      summary.textContent = description;
      link.append(heading, summary);
      element.append(link);
      return { element, text: normaliseLibraryText([title, description, keywords].join(" ")) };
    });
    resultList.replaceChildren(...libraryEntries.map(entry => entry.element));
    renderLibrarySearch();
  } catch {
    libraryContent.hidden = false;
    libraryResults.hidden = true;
    librarySearchStatus.textContent = normaliseLibraryText(libraryQuery.value)
      ? "Search unavailable. Try again or browse the topics." : "";
  } finally {
    loadingIndex = false;
  }
}

function renderLibrarySearch() {
  const query = normaliseLibraryText(libraryQuery.value);
  libraryContent.hidden = Boolean(query);
  libraryResults.hidden = !query;

  if (!query) {
    librarySearchStatus.textContent = "";
    return;
  }

  if (!libraryEntries) {
    librarySearchStatus.textContent = "Searching…";
    loadLibraryIndex();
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

libraryQuery.addEventListener("focus", loadLibraryIndex);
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
