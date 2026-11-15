// DEAL LIBRARIES
// The deal libraries offered to the user are deployed with the site, in the libraries folder:
//     libraries/index.json     the list of libraries, in the order shown:
//                              [ { "file": "Mendelson II.js", "title": "Mendelson II" }, ... ]
//     libraries/<file>         each library, in the format Palades / InstructConstruct save:
//                              const libDeals = [ {deal}, {deal}, ... ]
//                              ("var" or "let" also work, and a trailing module.exports line is ignored)
//
// Libraries are developed in Projects/DealLibraries. To publish a finished one, copy it into
// libraries, add a line for it to libraries/index.json, and deploy.
//
// The Select Deal Library button lists the libraries in index.json. The chosen library's file name is
// remembered (localStorage) so the same library opens next time; if there is none, or it is no longer
// listed, the first library in the list is opened. Everything is read with ordinary relative fetches,
// so smallCards runs from any static web server (Netlify, python -m http.server, Live Server).

const LIBRARY_FOLDER = "libraries/"
const LIBRARY_INDEX = LIBRARY_FOLDER + "index.json"
const LIBRARY_STORAGE_KEY = "smallCards.dealLibrary"
const OLD_LIBRARY_STORAGE_KEY = "smallCards.dealLibraryPath"   // Windows path saved by the serve.py version

// All deal browsing, selection and loading reads from currentLibrary
var currentLibrary = []
var currentLibraryInfo = null   // {file, title} of the loaded library

var availableLibraries = []     // the entries of libraries/index.json
let libraryRequest = 0

function readStoredLibrary(){
  try {
    const file = localStorage.getItem(LIBRARY_STORAGE_KEY)
    if (file){ return file }
    // Earlier versions stored a full Windows path: keep its file name
    const oldPath = localStorage.getItem(OLD_LIBRARY_STORAGE_KEY)
    if (oldPath){
      localStorage.removeItem(OLD_LIBRARY_STORAGE_KEY)
      return oldPath.split(/[\\/]/).pop()
    }
  } catch (e) { /* storage unavailable */ }
  return null
}

function storeLibrary(file){
  try { localStorage.setItem(LIBRARY_STORAGE_KEY, file) } catch (e) { /* storage unavailable */ }
}

// Reads libraries/index.json and returns its list of {file, title}
function loadLibraryIndex(){
  return fetch(LIBRARY_INDEX, { cache: "no-store" })
    .then(response => {
      if (!response.ok){ throw new Error("Could not load the list of deal libraries (" + LIBRARY_INDEX + ")\n\n" + response.status + " " + response.statusText) }
      return response.json()
    })
    .then(list => {
      if (!Array.isArray(list)){ throw new Error(LIBRARY_INDEX + " must be a list: [ { \"file\": ..., \"title\": ... }, ... ]") }
      return list
        .filter(entry => entry && typeof entry.file === "string" && entry.file)
        .map(entry => ({ file: entry.file, title: entry.title || entry.file.replace(/\.js$/i, "") }))
    })
}

// Reads a library file and returns its libDeals array.
// The file runs inside its own function, so its const/let/var and module.exports
// never clash with the page or with another library.
function loadDealLibrary(file){
  return fetch(LIBRARY_FOLDER + encodeURIComponent(file), { cache: "no-store" })
    .then(response => {
      if (response.status === 404){ throw new Error("The deal library " + file + " is not on this site.") }
      if (!response.ok){ throw new Error("Could not load the deal library " + file + "\n\n" + response.status + " " + response.statusText) }
      return response.text()
    })
    .then(text => {
      let deals
      try {
        deals = new Function("module", "exports",
          text + "\nreturn typeof libDeals === 'undefined' ? undefined : libDeals")({ exports: {} }, {})
      } catch (e) {
        throw new Error(file + "\nis not a valid deal library:\n" + e.message)
      }
      if (!Array.isArray(deals) || deals.some(deal => !deal || typeof deal !== "object")){
        throw new Error(file + "\nis not a valid deal library: it does not define libDeals = [ {deal}, ... ]")
      }
      return deals
    })
}

// Loads the library and makes it the current one.
// If it cannot be loaded, the error is shown and the current library is left unchanged.
function openDealLibrary(info){
  const request = ++libraryRequest
  return loadDealLibrary(info.file).then(deals => {
    if (request !== libraryRequest){ return }   // a later request has superseded this one
    currentLibrary = deals
    currentLibraryInfo = info
    storeLibrary(info.file)
    refreshLibraryViews()
  }).catch(err => {
    if (request !== libraryRequest){ return }
    console.error(err)
    alert(err.message)
    refreshLibraryViews()
  })
}

// Re-reads the list of libraries, then re-reads the current library, or the one remembered
// from last time, or the first in the list
function refreshDealLibraries(){
  return loadLibraryIndex()
    .then(list => {
      availableLibraries = list
      if (list.length === 0){
        currentLibrary = []
        currentLibraryInfo = null
        refreshLibraryViews()
        return
      }
      const wanted = (currentLibraryInfo && currentLibraryInfo.file) || readStoredLibrary()
      const info = list.find(entry => entry.file === wanted) || list[0]
      return openDealLibrary(info)
    })
    .catch(err => {
      console.error(err)
      alert(err.message)
      refreshLibraryViews()
    })
}

// Select Deal Library: show or hide the list of libraries
function toggleLibraryChoices(){
  const choices = document.getElementById("libraryChoices")
  if (!choices){ return }
  if (choices.classList.contains("hidden")){
    renderLibraryChoices()
    choices.classList.remove("hidden")
  } else {
    choices.classList.add("hidden")
  }
}

function renderLibraryChoices(){
  const choices = document.getElementById("libraryChoices")
  if (!choices){ return }
  choices.innerHTML = ""
  if (availableLibraries.length === 0){
    choices.textContent = "No deal libraries are available."
    return
  }
  availableLibraries.forEach(info => {
    const item = document.createElement("button")
    item.type = "button"
    item.className = "library-choice"
    if (currentLibraryInfo && currentLibraryInfo.file === info.file){ item.classList.add("current") }
    item.textContent = info.title
    item.title = info.file
    item.addEventListener("click", () => {
      choices.classList.add("hidden")
      openDealLibrary(info)
    })
    choices.appendChild(item)
  })
}

function refreshLibraryViews(){
  const name = currentLibraryInfo ? currentLibraryInfo.title : "none"

  // Library screen header:  Deal Library: <name>   n deals   [Select Deal Library]
  const nameText = document.getElementById("libraryName")
  if (nameText){ nameText.textContent = name }

  const count = document.getElementById("libraryCount")
  if (count){
    const n = currentLibrary.length
    count.textContent = currentLibraryInfo ? n + (n === 1 ? " Deal Available" : " Deals Available") : ""
    count.classList.toggle("hidden", !currentLibraryInfo)
  }

  // Choosing a library only makes sense when there is more than one
  const several = availableLibraries.length > 1
  const button = document.getElementById("selectLibraryBtn")
  if (button){ button.classList.toggle("hidden", !several) }
  const choices = document.getElementById("libraryChoices")
  if (choices && !several){ choices.classList.add("hidden") }

  // Main (playing) window
  const nameLabel = document.getElementById("libraryPathLabel")
  if (nameLabel){ nameLabel.textContent = "Library: " + name }

  renderLibraryChoices()
  if (typeof populateLibraryTable === "function"){ populateLibraryTable() }
}

function getLibraryDeal(index){
  return currentLibrary[index]
}

function getRandomLibraryDeal(){
  return currentLibrary[Math.floor(Math.random() * currentLibrary.length)]
}

// The library is first read when script.js shows the library screen (showLibraryScreen)
function initDealLibraries(){
  document.getElementById("selectLibraryBtn").addEventListener("click", toggleLibraryChoices)
}

document.addEventListener("DOMContentLoaded", initDealLibraries)
