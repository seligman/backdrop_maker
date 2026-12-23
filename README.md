# Backdrop wallpaper studio

This is a wallpaper maker that fits in a single HTML page.  It has 161 procedurally drawn designs and 177 palettes, and you can tweak each design's own settings, along with its palette, seed, brightness and grain.  When it looks right, you can export a PNG at the size of your screen, at one of a bunch of common desktop and phone sizes, or at any size up to 8192 pixels on a side.  It'll also export a whole set of sizes at once.

You can try it out online [here](http://seligman.github.io/backdrop_maker/backdrop_maker.html).  It opens on the gallery of designs:

![The gallery](images/gallery.jpg)

Everything is drawn on your own device, and the page works offline, even when it's opened straight from disk.  It remembers your edits to each design between visits, and you can save the variations you like and back them up to a file.

Open a design and you get its settings beside a preview of the picture:

![Editing a design](images/editor.jpg)

For a size that isn't 16:9, like a phone's screen, a frame on the preview shows which part of the picture ends up in the PNG.  Drag it, or move it with the arrow keys, to pick a different part:

![The crop frame for a phone-sized PNG](images/phone_crop.jpg)

There's also a Page background mode, which shows the design behind a sample web page, fitted to the page's colours, along with the code a site would use to do the same:

![Page background mode](images/page_background.jpg)

The page is one file, `backdrop_maker.html`, built from the sources in this folder.  The folder holds everything the page needs, so it can be copied or published on its own.

## Building

```
python3 build.py
```

It needs Python 3.8 or later, and nothing else.  It writes `backdrop_maker.html` into this folder.  You can open that file in a browser, or serve it from anywhere, since it doesn't need any other file.

| | |
|---|---|
| `python3 build.py --out FILE` | write the page to FILE instead |
| `python3 build.py --check` | write nothing; exit 1 if the page is not what a build would write now |
| `python3 build.py --force` | overwrite the page even if it was edited by hand since it was built |

The built page's second line says where it was built from, and holds a digest of what was built.  If the page was changed by hand after that, the next build stops instead of overwriting the change.  When that happens, either move the change into `src/`, or pass `--force`.  Put simply, edit the sources, not the built page.

When this folder sits inside the Backdrop kit's project, the page is written one folder up instead.  There's more on that at the end of this file.

## What's where

| path | what it holds |
|---|---|
| `build.py` | the build: puts `src/page.html` and what it includes together into one page |
| `src/page.html` | the page itself: head, markup, and include lines for everything else, in order |
| `src/style.css` | all the page's CSS |
| `src/fonts/` | DM Sans, regular and bold, as WOFF, and its licence (`OFL.txt`) |
| `src/engine/` | the drawing engine: palettes, the designs and their settings, `paint()` and `subdue()` |
| `src/engine/engine.js` | the engine's parts, in order, between its `// @engine-begin` and `// @engine-end` lines |
| `src/engine/catalogue.js` | palettes and the groups the palette menu lists them in, the setting helpers (`range`, `toggle`, `choice`) and every design's entry |
| `src/engine/blurbs.js` | one sentence about each design, shown under its name |
| `src/engine/order.js` | the gallery's order, the New filter, and `defaultState()` |
| `src/engine/paint.js` | `paint()`: the helpers every design draws with, an include line per design, and the finish (grain, brightness, subdued) |
| `src/engine/draw/<id>.js` | how one design is drawn: its `function <id>(){...}` inside `paint()`.  Files starting with `_` hold helpers several designs share |
| `src/engine/subdue.js` | `subdue()`, the softening pass for the subdued finish |
| `src/app/` | the page's behaviour, in eight parts: `basics` (DOM helpers, icons, storage, messages, theme), `render` (drawing workers, gallery tiles, the preview), `gallery` (drafts and how they are kept, saved variations and their backup file, filters, shuffle), `editor` (settings, undo and redo, Randomize and its locks, the palette menu and My palettes), `export` (PNG sizes, the crop frame, export of one size or a set, the phone's picture sheet and bottom bar), `lightbox` (the expanded view), `page-mode` (Page background mode) and `route` (addresses) |
| `vendor/backdrop-kit.js` | the Backdrop kit, for Page background mode (see "The kit inside", below).  Not edited here |
| `images/` | the screenshots in this README.  The page doesn't use them |

## How the page is put together

`build.py` reads `src/page.html` and replaces each include line with the file it names.  An include line holds nothing but one of these, whichever suits the place it's in:

```
<!-- @include PATH -->      /* @include PATH */      // @include PATH
```

PATH is relative to the file the line is in, and has to stay inside this folder.  Included files can include others: `page.html` includes `engine/engine.js`, which includes `paint.js`, which includes each `draw/<id>.js`.  A file goes in exactly as it is, so it's easy to read the built page against the sources.

In an included `.css` file, a `url(PATH)` naming a file in this folder becomes a `data:` URL, which is how the fonts travel inside the page.  Other `url()`s (`data:`, `https:`, `#id`) are left alone.

The build stops with a message if an include names no file or a file outside this folder, if a line starts like an include but isn't one (a path with a space, or something after the path), if files include each other in a loop, or if a `.js` file holds `</script` (or a `.css` file `</style`), since the browser would end the element there.  In a string, write `<\/script>`.

Line endings and a byte-order mark in the sources make no difference.  The page comes out the same from a Windows checkout, and it's always written with LF line endings.

## The code

The page has two scripts.  The first is the kit, which is optional.  The second is one script made of `src/engine/` and then `src/app/`, in the order `page.html` lists them.  They share one scope, so a top-level name in one file is visible in the files after it.

The engine is everything that draws, and it has no DOM code, apart from `offscreen()`'s fallback (below).  Here's its interface:

- `palettes`: `{name: ['#rrggbb' x 5]}`, each going from shadow to highlight.
- `paletteGroups`: `[[heading, [palette name, ...]], ...]`, the palette menu's sections, in order.
- `designs` and `byId`: every design as `{id, name, category, palette, seed, grain, controls}`, in gallery order.
- `blurbs`: `{id: sentence}`.
- `defaultState(design)`: a design's starting state, `{id, seed, colors, values, brightness, intensity, grain, subdued, darkText}`.
- `paint(canvas, state)`: draws that state on the canvas, a 16:9 picture at the canvas's size.
- `subdue(canvas, darkText, image)`: the subdued finish (`paint()` calls it when `state.subdued` is set).  `image`, optional, is the canvas's pixels as `ImageData` when the caller has them already.

The page draws in Web Workers when it can, and it makes a worker from the source text of `paint()` and `subdue()` (their `toString()`).  That means those two functions can't take anything from outside themselves.  Everything a design uses has to be inside `paint()`, which is why the `draw/` files are included inside its body, not beside it.  Stick to `paint()`'s own helpers, the design's state, and the JavaScript built-ins.

A design draws in a 1920 x 1080 coordinate space, whatever the canvas size.  Inside its function it has these, from `paint.js`:

| name | what it is |
|---|---|
| `C`, `W`, `H`, `s` | the 2D context, 1920, 1080, and the scale from those units to the canvas |
| `p`, `v`, `seed`, `id` | the five colours (`p[0]` shadow to `p[4]` highlight), the design's settings by id, the seed, the design's id |
| `R()`, `pick(a, b)`, `sign()`, `random(stream)` | seeded random numbers: 0 to 1, between a and b, ±1, and a new generator for a separate stream (use one per part, so changing one part leaves the others alone) |
| `noise(x, y)`, `fbm(x, y, octaves, persistence)`, `field(fn)` | value noise, fractal noise, and a fill of the whole canvas pixel by pixel, at the canvas's own resolution |
| `shade(t)`, `blend(a, b, t)`, `alpha(col, a)`, `rgb(col)` | a colour along the palette (0 to 1), a mix of two colours, a colour with alpha, a colour's [r, g, b] |
| `rect`, `circle`, `halo`, `line`, `path`, `terrain`, `linear`, `vertical`, `radial`, `stops`, `rotate` | drawing shorthands |
| `star`, `starField`, `sun` | sky pieces |
| `offscreen(w, h)` | a scratch canvas: an `OffscreenCanvas`, or a `<canvas>` element on the main thread of a browser without one.  Use it rather than `new OffscreenCanvas` |
| `sat`, `mix`, `smooth`, `P` (π), `T` (2π), `rad` (π/180), and from `Math` only `sin`, `cos`, `pow`, `sqrt`, `abs`, `exp`, `floor`, `min`, `max`, `round`, `hypot` | arithmetic.  Write any other `Math` function in full (`Math.ceil`, `Math.atan2`, ...).  `sign()` is the seeded ±1 above, not `Math.sign` |

`draw/_primitives.js` adds `fill`, `poly`, `oval`, `segment`, `regular`, `fogBank`, `pine` and `birds`, and `draw/_leaf.js` adds `leaf`.

## Adding or changing a design

If you'd like to add a design of your own, or change one that's here, these are the steps:

1. **Palette.**  Use an existing one, or add `'Name':'rrggbb rrggbb rrggbb rrggbb rrggbb'` (shadow to highlight, lowercase hex, on a line of its own indented two spaces) to a palette block in `engine/catalogue.js`, and add its name to one section of `paletteGroups` there.  The build stops if a palette is in no section or in two, or if two palettes share a name or a set of colours.
2. **Entry.**  Add `design('id','Name','Category','Palette',seed,grain,[settings])` to one of the lists in `engine/catalogue.js`.  Those in `addedDesigns` show under the New filter.  The categories are Abstract, Fractal, Geometric, Landscape, Nature, Pattern and Space.  `seed` is the starting pattern and `grain` the starting grain (0 to 100).

   The id is lowercase letters and digits, starting with a letter.  It shows up in addresses, and it becomes the name of a function inside `paint()`, so it can't be a JavaScript reserved word, or a name `paint()` already has (those in the table above, and anything else declared in `paint.js`, `draw/_primitives.js` or `draw/_leaf.js`).  The build doesn't catch that: a clash with a `const` stops the whole page with an error, and a clash with a function quietly replaces that helper in every design (an id `sun` changes Ridgelines, Dunes and Harbor).  In the Backdrop kit's project it also can't be one of the kit's own design ids, such as `ridgelines`, `threads`, `starchart` or `halftone` (the kit's build refuses those).
3. **Settings.**  `range(id, label, init, min, max, unit, step)`, `toggle(id, label, init)` and `choice(id, label, init, ['Option', ...])`, a menu whose value is the option's index.  Write the arguments as plain literals, since the Backdrop kit's build reads them (see the end of this file).  When you add a setting to a design that already exists, make its default draw what the design drew before: a saved variation without that setting gets the default.
4. **Blurb.**  One sentence in `engine/blurbs.js`.
5. **Order.**  Put the id in `sequence` in `engine/order.js`.  A design missing from it isn't shown.
6. **Drawing.**  Write `engine/draw/<id>.js` holding `  function <id>(){ ... }`, indented two spaces like the others.  Add `  // @include draw/<id>.js` to `engine/paint.js` with the others, and the id to the list in the `({...})[id]()` line near the end of `paint()`, which calls the design's function.
7. **Build** (`python3 build.py`), open the page, and look at the design at a few seeds and at every setting's extremes.

A design has to draw the same picture every time from the same state, so use `R()` and the other seeded helpers, never `Math.random()` or the time.

## Addresses

The page's addresses are hashes, so they work from disk too: `#gallery`, `#saved`, `#design/<id>` (that design in the editor) and `#saved/<uid>`.  `#design/<id>/<settings>` opens a design with settings: URI-encoded JSON `{seed, colors, values, brightness, intensity, grain, subdued, darkText, crop}`, each optional (`crop` is `{x, y}`, 0 to 1, where the frame sits).  Anything in it that makes no sense keeps the design's default, and a setting is held to its range and step.  The Backdrop kit's `studioLink()` makes these links.

While a design is open in the editor, the address is kept as a link to what's on screen (the history entry is replaced, so Back is unchanged), so a bookmark or a shared address opens the same picture.  A link is applied each time it's opened (typed, followed, or from a bookmark or the browser's history list), even one the editor wrote itself, but coming Back or Forward to it later keeps whatever was changed since.  To do that, the page marks the history entry it applied a link to as its own (`history.state`), as it does the entries it rewrites.  The address a page loads with is applied too, except on a reload.  That's because the address can be up to half a second behind the screen, so a reload takes the open draft from the tab's own copy instead (session storage, `backdrop.1.open`, written as the page is hidden or left).

The page keeps these in the browser's local storage, under keys starting with `backdrop.1.`: saved variations, drafts (each design's edits, so they outlast a reload), Shuffle all's undo (until the next edit), My palettes, the Randomize locks, the sizes ticked for a set, and the page's preferences (theme, finish, sizes, Page background settings).  Other undo history lasts until the page is closed.  If the browser refuses to store anything, the page says so in a message that stays until it's dismissed (its Dismiss button, or Esc anywhere but a text box, a drop-down list, the open palette menu or a dialog, which use Esc themselves), and it keeps its changes until the page is closed.

**Export saved** writes the saved variations to `backdrop-saved.json`, and **Import** reads a file like that back in, up to 1 MB.  Each record in it is rebuilt from the fields a saved variation has, and checked the same way a link's settings are.  It needs a design the page has, a seed and five colours, or it's skipped.  Settings are held to their range and step, colours are stored in lower case, and anything else is dropped.  A variation that's already saved (the same uid or the same picture) is skipped.  The page keeps at most 1000 saved variations, from an import or from Save, and says how many it left out.  The page shares local storage with whatever else is served from its origin, which is why the file is checked and capped.

## The kit inside

`vendor/backdrop-kit.js` is the Backdrop kit, which draws designs as a web page's background.  The page uses it for its Page background mode: the chosen design behind a sample page, fitted to the page's colours, with the code a site would use.  The page hands the kit its own engine, so every design here, including one you add, shows in that mode's preview without the kit being rebuilt.

The code that **Copy page code** gives you loads `backdrop.js`, which is `dist/backdrop.js` from the Backdrop kit's project, and this folder doesn't have that file.  `vendor/backdrop-kit.js` isn't a stand-in for it.  It doesn't have the studio's engine, so on a site it draws only the kit's own eight designs.  A design added here only reaches `dist/backdrop.js` when the kit's project is rebuilt from these sources, and until then the copied code draws Facets in its place.

The kit is built by the Backdrop kit's own project, which writes this file, so leave it as it is.  To build the studio without it, take its `<script id="backdrop-kit">` element, and the comment above it, out of `src/page.html`.  The page then hides Page background mode and is just a wallpaper studio.

## In the Backdrop kit's project

This folder started out as part of the Backdrop kit, where the studio's engine is also the source of most of the kit's designs.  When the folder above holds the kit's `build.py` and `src/runtime.js`, this `build.py` writes the page there, as `../backdrop_maker.html`, where the kit's own build and its users expect it.

In that case, after changing designs, run the kit's own build in the folder above:

```
python3 build.py --minify /path/to/esbuild
```

It reads the engine from these sources, builds the kit's files, writes the kit into `vendor/backdrop-kit.js`, and then builds the page.  Without `--minify` it writes an unminified kit (about 540 KB instead of 280 KB), so the page grows by about 260 KB, and it deletes the kit's `.min.js` files.  This folder's `build.py` on its own only rebuilds the page.

## Where the newer designs came from

A good chunk of what's here came from WPTK's fork of this folder, <https://github.com/WPTK/backdrop_maker>, which I merged back into this folder in December 2026.  That's where the designs in `addedDesigns` (all but Bloom), the 97 palettes after the first 78, and the palette menu's sections came from, along with the crop frame, export sets, the picture sheet, Randomize locks, My palettes, drafts kept across reloads, full addresses and the saved-variations backup.  The fork lists them too.  It takes the 97 palettes from <https://github.com/WPTK/ADSBx-Altitude-Colors>, under the MIT licence.

## Fonts and licence

The page embeds DM Sans, Copyright 2014 The DM Sans Project Authors, under the SIL Open Font License 1.1.  The licence is in `src/fonts/OFL.txt`, and the built page carries it too, at its end.
