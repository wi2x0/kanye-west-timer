# Kanye West Timer

<img src="app/icon.png" width="96" alt="Pixel character icon">

A pixel study buddy for Windows. He stands on your screen, dances, records music and works at his desk while you study, and tells you when to take a break.

<img src="scenes.png" width="620" alt="16 small animated scenes: desk, office, board, recording, producing, piano, DJ, design, eating, cooking, TV, news, games, basketball, weights, nap">

## Download

1. Open **[Releases](https://github.com/wi2x0/kanye-west-timer/releases/latest)** and download **KanyeWestTimerSetup.exe**.
2. Open it and press **INSTALL**. It downloads the rest (about 120 MB) once.

Windows may say "Windows protected your PC", because the app has no paid signature. If you are happy to run it, click **More info**, then **Run anyway**. All the code is here if you want to check it first, the setup too.

**Already have an older version?** Quit him (SETUP > QUIT) and run the new setup. If it does not find him by itself, press **CHANGE** and choose his folder. Your study time and settings stay.

## What it does

- Counts your study time and pauses after 15 minutes without mouse or keyboard
- Forgot to pause? Take minutes off again. It only goes back, never forward
- Breaks for water, coffee, reels and a meal, all editable
- 16 animated scenes and 6 dance moves, each one can be switched off
- 18 real outfits from 2004 to 2021, chosen from pictures, 6 of them unlocked by studying
- Subjects, tasks, quick notes, exam countdown, daily goal and streaks
- Stats for the week and a month calendar
- Keyboard shortcuts, and he hides when something is full screen

Your data stays on your computer, in the `data` folder next to the app.

## The wardrobe

Every break has its own outfit. He wears it while you study up to that break.

<img src="outfits.png" width="620" alt="All 18 outfits with their years">

<img src="panel.png" width="380" alt="Choosing an outfit in the panel">

## Run it from the code

Needs [Node.js](https://nodejs.org).

```
npm install
npm start
```

The setup file is made from this code with `setup/build.ps1`. It needs nothing extra, only Windows.

## Credits

Unofficial fan project. Not connected to or approved by Kanye West.

Fonts: [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans), [Silkscreen](https://github.com/googlefonts/silkscreen) and IBM Plex Sans Arabic, all under the [SIL Open Font License 1.1](https://scripts.sil.org/OFL). Built with [Electron](https://www.electronjs.org).
