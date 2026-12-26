# PhylloVex phone app

How to start it: see [the main README](../README.md). **This is the design only.** Everything is sample data, the camera is pretend, and nothing is saved or sent.

## Where things are
- `app/`: the screens. `(tabs)` holds Home, Photos, Warnings and Settings. `check.tsx` is the photo check.
- `components/bits.tsx`: shared parts. Pages are open and flat: use `Row` and thin lines, not cards.
- `components/ui/`: components from [React Native Reusables](https://reactnativereusables.com), restyled for PhylloVex (MIT licence, see the file there).
- `global.css`: colours, text sizes and the leaf-shaped corners, the same as the website.
- `lib/data.ts`: all sample data. `lib/store.ts`: what the app remembers while it is open.
- `lib/icons.ts`: add a line here for each new icon. Importing them all makes the app slow to load.

## Try these
- **Settings, "No signal":** take a photo and see it wait on the phone. Turn the signal back on, and it goes out.
- In the camera, pick **Clear**, **Hard to tell** or **Blurry** to see each answer.

`npm run check` checks the code.
