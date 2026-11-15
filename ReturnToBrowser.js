// ReturnToBrowser.js
// A "Return to Browser" button in the top-right corner of every screen (library, table, contract
// and score screens), always shown, so a player can always find the way back to the browser.
//
// SmallCards can be open where the browser's own controls are missing or hard to find:
//   - a Home Screen app on a phone (iOS opens Home Screen sites as apps, with no Safari controls);
//   - Palades' play-test window (Edge/Chrome --app: no address bar, tabs or Back button);
//   - full screen (the Fullscreen API, or F11);
//   - Safari with its toolbar shrunk to a thin strip (landscape, or after scrolling).
// A web page cannot close Safari, close a Home Screen app or shrink its own window, so the button
// does what a page can do:
//   - in full screen it is "Exit Full Screen" and leaves full screen at once;
//   - otherwise it opens a small panel that opens SmallCards in Safari / a normal browser tab and
//     says, in one line, how to leave from where the player is (swipe up, tap Safari's bar, ...).

(function(){
  const appModes = window.matchMedia
    ? window.matchMedia("(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)")
    : null
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)   // iPad asking for desktop pages
  const isPhoneOrTablet = isIOS || /Android|Mobi/i.test(navigator.userAgent)

  function pageFullScreen(){
    return document.fullscreenElement || document.webkitFullscreenElement || null
  }

  // Where the player is: "fullscreen" (the page is full screen), "app" (a window without browser
  // controls), "playtest" (Palades' --app window) or "browser" (an ordinary tab)
  function where(){
    if (pageFullScreen()){ return "fullscreen" }
    if (typeof isPlayTest === "function" && isPlayTest()){ return "playtest" }
    if ((appModes && appModes.matches) || navigator.standalone){ return "app" }
    return "browser"
  }

  // This page, for a browser tab: without ?playtest, which belongs to Palades' window alone
  function pageUrl(){
    const url = new URL(location.href)
    url.searchParams.delete("playtest")
    return url.href
  }

  // The panel's link, its label and the one-line hint for where the player is
  function advice(){
    const mode = where()
    const url = pageUrl()
    if (mode === "app" && isIOS){
      return {
        // iOS opens x-safari-https:// links in the Safari app, out of the Home Screen app
        href: url.replace(/^http(s?):\/\//, "x-safari-http$1://"),
        label: "Open in Safari",
        hint: "This is a Home Screen app, which has no Safari buttons. To leave it, swipe up from the bottom edge of the screen.",
      }
    }
    if (mode === "app"){
      return {
        href: url, label: "Open in Browser",
        hint: isPhoneOrTablet
          ? "This is a Home Screen app. To leave it, use your phone's Back or Home gesture."
          : "This is an app window. Close it with the × at its top right, or press F11 or Esc if it fills the screen.",
      }
    }
    if (mode === "playtest"){
      return {
        href: url, label: "Open in Browser",
        hint: "This is Palades' play-test window, which has no browser buttons. Close it with the × at its top right.",
      }
    }
    if (isIOS){
      return {
        href: url, label: "Open in a New Safari Tab",
        hint: "If Safari's buttons are hidden, tap the thin bar at the very bottom of the screen (at the top in landscape) to show them.",
      }
    }
    return {
      href: url, label: "Open in a New Browser Tab",
      hint: isPhoneOrTablet
        ? "Use your browser's Back button or address bar. If they are hidden, tap the top of the screen."
        : "Use your browser's Back button or address bar. If the window fills the screen, press F11 or Esc.",
    }
  }

  function exitFullScreen(){
    const exit = document.exitFullscreen || document.webkitExitFullscreen
    if (exit){ exit.call(document) }
  }

  let button = null
  let panel = null

  function build(){
    button = document.createElement("button")
    button.id = "returnToBrowser"
    button.type = "button"
    button.setAttribute("aria-haspopup", "dialog")
    button.addEventListener("click", () => {
      if (where() === "fullscreen"){ exitFullScreen(); return }
      panel.classList.contains("hidden") ? openPanel() : closePanel()
    })

    panel = document.createElement("div")
    panel.id = "returnPanel"
    panel.className = "hidden"
    panel.setAttribute("role", "dialog")
    panel.setAttribute("aria-label", "Return to Browser")
    panel.innerHTML = `
      <p id="returnHint"></p>
      <a id="returnOpen" target="_blank" rel="noopener"></a>
      <button id="returnClose" type="button">Close</button>`
    panel.querySelector("#returnClose").addEventListener("click", closePanel)
    panel.querySelector("#returnOpen").addEventListener("click", closePanel)
    document.body.appendChild(panel)

    // In Palades' play-test window the button joins the play-test bar (PlayTest.js), so the two
    // never overlap; everywhere else it sits in the top-right corner
    const playTestBar = document.getElementById("playTestBar")
    ;(playTestBar || document.body).appendChild(button)
    document.body.classList.add("has-return-button")
    update()
  }

  function openPanel(){
    const a = advice()
    panel.querySelector("#returnHint").textContent = a.hint
    const link = panel.querySelector("#returnOpen")
    link.textContent = a.label
    link.href = a.href
    panel.classList.remove("hidden")
    button.setAttribute("aria-expanded", "true")
  }

  function closePanel(){
    panel.classList.add("hidden")
    button.setAttribute("aria-expanded", "false")
  }

  function update(){
    if (!button){ return }
    const full = where() === "fullscreen"
    button.textContent = full ? "Exit Full Screen" : "Return to Browser"
    button.title = full ? "Leave full screen" : "How to get back to the browser"
    if (full){ closePanel() }
  }

  document.addEventListener("fullscreenchange", update)
  document.addEventListener("webkitfullscreenchange", update)
  if (appModes){
    if (appModes.addEventListener){ appModes.addEventListener("change", update) }
    else if (appModes.addListener){ appModes.addListener(update) }      // older Safari
  }
  // Esc or a tap elsewhere closes the panel
  document.addEventListener("keydown", e => { if (e.key === "Escape" && panel){ closePanel() } })
  document.addEventListener("click", e => {
    if (panel && !panel.classList.contains("hidden")
        && !panel.contains(e.target) && e.target !== button){ closePanel() }
  })

  if (document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", build)
  } else {
    build()
  }
})()
