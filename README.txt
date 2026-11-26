STREET RACING SIMULATOR — STARTER PROJECT
========================================

WHAT YOU NEED
- VS Code
- A modern browser (Chrome, Edge, Firefox or Safari)
- Internet connection (Three.js and fonts load from CDNs)

HOW TO RUN
1. Extract street-racing-simulator.zip.
2. Open VS Code.
3. Choose File > Open Folder.
4. Select the extracted "street-racing-simulator" folder.
5. In VS Code, open index.html.
6. If you have Live Server installed, right-click index.html and choose
   "Open with Live Server".
   OR use the VS Code terminal:
       python3 -m http.server 8000
   Then open http://localhost:8000 in your browser.

IMPORTANT
Do not just double-click index.html. The project uses JavaScript modules,
so it should be run through a local web server.

CONTROLS
↑ or W       Accelerate
↓ or S       Brake / reverse
← or A       Steer left
→ or D       Steer right
SPACE        Handbrake
C            Switch camera angle
P or ESC     Pause / resume

WHAT IS INCLUDED
- Three.js 3D scene
- Oval Coastline GP circuit
- Player sports car and two AI rivals
- Third-person chase camera (C switches to overhead camera)
- Speedometer, gear display, lap counter and timer
- Three-lap race countdown and finish screen
- Best lap saved in this browser using localStorage

NOTES
This is a playable first version made from procedural 3D shapes. It is not
a full commercial racing simulator yet. The car and track are starter
models; later versions can add imported 3D car models, better tyre physics,
engine sounds, menus, more tracks, and improved AI.
