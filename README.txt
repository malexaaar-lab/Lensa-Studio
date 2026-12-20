LENSA STUDIO — PRO STARTER V2.0

WHAT'S INCLUDED
- Redesigned professional editorial interface; desktop sidebar and mobile bottom navigation
- Responsive layout and light/dark appearance preference
- Pose library with category filters, live search, and saved favorites
- Photobooth camera preview with front/rear camera switching where supported
- Mirror preview toggle, rule-of-thirds / center / square / no-grid options
- 0 / 3 / 5 / 10 second countdown
- Four-frame photo strip with three visual styles
- Undo last frame, reset session, save/download strip
- Local gallery with download and delete controls
- Photography learning cards
- Local browser storage for theme, favorites, and saved strips

IMPORTANT LIMITATIONS
- This is a web app project, not yet an Android APK.
- Camera needs HTTPS (GitHub Pages works) or localhost and user permission.
- Camera switching depends on the phone/browser and available cameras.
- Gallery and favorites use browser localStorage. They remain on that device/browser and can be lost if app/browser data is cleared.
- The Google Fonts import needs internet; system fallback fonts are provided.
- Test camera permission, camera switching, back navigation, and storage in the final Android wrapper before considering the APK complete.

PUBLISH
1. Extract this ZIP.
2. Upload index.html, style.css, app.js to your GitHub repository root.
3. In GitHub repository Settings > Pages, deploy from the main branch and root folder.
4. Open the generated HTTPS URL on your Android phone.
5. Test all features and allow camera permission when asked.
6. After web testing, package the HTTPS app into an Android APK using a free Android wrapper/build route. Android camera permission and navigation must be tested in that wrapper.


VERSION 3.0 ADDITIONS
- Smart Pose Finder: setting + mood based suggestions from the built-in pose library. This works offline with curated rules; it is not a cloud AI model and requires no paid API.
- Angle Assistant: practical camera angle and framing tips for portraits, full-body photos, groups, objects, and selfies.
- Additional photobooth templates: Polaroid-style and 2x2 contact sheet, plus classic, dark, and warm.
- Border styles: clean, fine, wide, and accent.
- Photo finish tools: original, soft, monochrome, warm, vivid, and matte looks; brightness, contrast, and saturation controls are applied to exported strips.
- More learning cards: exposure and focus.
- Inspiration board: save notes and optional compressed reference images locally, with delete controls.
- Storage note: inspiration images and strips use browser localStorage. Large collections may fill device storage; reference images are resized/compressed.
