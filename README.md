# JavaScript Site Toggle

## Goal
A Chrome/Edge extension that allows one-click toggling of JavaScript per website.

## Current Features
- Toggle JavaScript for current website
- ON/OFF badge
- Automatic badge updates on navigation

## Things I Learned
- Manifest V3
- Service Workers
- chrome.contentSettings
- chrome.action
- chrome.tabs

## Future Ideas
- Custom icons
- Popup UI
- Keyboard shortcut
- Export/import blocked sites

## Notes
Chrome stores the JavaScript permission itself.

The extension does NOT maintain its own database of blocked sites.

The extension simply asks Chrome:
- Is JS blocked?
- Block JS
- Remove JS block

Chrome persists those rules across browser restarts.

# what if i load this extension folder in 2 browser simultaneously and use it? will it affect anything?
no it will not


You disabled JavaScript earlier
        ↓
Browser stored a site permission rule
        ↓
You return to that site later
        ↓
Browser automatically applies the rule
        ↓
Our extension reads the rule
        ↓
Badge displays OFF


