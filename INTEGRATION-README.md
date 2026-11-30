# Growth Garden integration

## Run the project

Open `index.html` using a local web server (for example, the Live Server extension in Visual Studio Code). The homepage loads `Home.sketch.js` and links to each exercise as a separate page.

## Exercise pages

- `Tap_Flower/index.html` loads the Tap the Flower sketch.
- `Harvest_Fruit/index.html` loads the Harvest the Fruit sketch.
- `Piano/index.html` loads the Piano Tiles sketch.
- Catch the Butterfly remains part of the Growth Garden homepage sketch.

Each separate exercise page has a **Growth Garden** link in the upper-right corner. Harvest the Fruit's completion/exit navigation also returns to the homepage.

## Why the exercises remain separate

Each exercise sketch defines p5.js lifecycle functions such as `setup()`, `draw()`, and input handlers, and several use overlapping global variable names. Loading them together on one page would cause naming conflicts. Keeping them on separate pages preserves each sketch's existing code and behavior while allowing navigation between activities.

## Notes

- The homepage `index.html` was repaired to remove unresolved merge-conflict markers and now loads `Home.sketch.js`.
- Existing original sketch files and p5.js libraries are retained.
- JavaScript syntax checks passed for the homepage and all three exercise sketches.
