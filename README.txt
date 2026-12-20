LENSA STUDIO — ONE-PASS UPDATE 3.1

WHAT THIS UPDATE DOES
• Keeps your existing Lensa Studio pages and features.
• Adds Android/browser back-button navigation between app sections.
• Releases the camera when leaving the photobooth or switching away from the app.
• Adds live filter feedback to the four captured thumbnails; exported strips still use the app's existing photo-finish rendering.
• Adds installable web-app metadata and a simple offline app shell for the pages/assets.
• Adds small-screen layout and keyboard-focus refinements.
• Updates the visible version label to 3.1.

IMPORTANT
This is a one-pass patch package, not a replacement for your existing style.css or app.js. Keep those two files. The updated index.html expects them in the same GitHub repository root, and it loads enhancements.js after app.js.

ONE-TIME UPDATE STEPS
1. Open your GitHub repository: https://github.com/malexaaar-lab/Lensa-Studio
2. Upload the five files from this package to the repository root: index.html, enhancements.js, manifest.webmanifest, sw.js, and icon.svg.
3. Choose to replace the existing index.html when GitHub asks. Do NOT delete style.css or app.js.
4. Commit the changes to the main branch.
5. Wait for GitHub Pages to finish publishing, then open https://malexaaar-lab.github.io/Lensa-Studio/ and refresh once.
6. If an older version remains visible, close the tab and reopen the site. The service worker updates its cache after deployment.

NOTES
• This remains a web app/PWA, not an APK. A separate Android packaging step is still needed for an APK.
• Camera access requires HTTPS and permission. GitHub Pages uses HTTPS.
• The offline shell caches the app files, but camera permission and some browser features still require the browser/device.
• Photos and saved items remain in local browser storage; clearing site/app data can remove them.
