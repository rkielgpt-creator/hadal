# Hadal on iPhone

## Home Screen

Open the published game in Safari, choose **Share → Add to Home Screen**, and launch the new icon once while online. Wait for the title to confirm the offline copy. Go to **Settings → Check for updates** to check immediately.

The game checks when it opens, returns to the foreground or reconnects. It also checks every 15 minutes on a visible title screen. A new release shows its notes and download size. **Install now** authorizes that release. **Not now** leaves the running game in place. **Play meanwhile** lets the download finish during a descent. The restart waits until the player returns to the title.

Publishing a newer `version.json` and its matching `v/<hash>/` folder to the configured site triggers discovery. A code-only commit has no effect until the site publishes a new build. The build number must increase. Leave earlier release folders available for players still on those versions.

## Xcode

From a checkout containing `version.json` and `v/`, run the following before building.

```sh
python3 platform/game.py
python3 platform/tests/xcode.py
open platform/ios/Hadal.xcodeproj
```

For a locally staged site, use `python3 platform/game.py site` instead. This verifies the release and prepares the offline copy in `platform/ios/www`. The Xcode project targets iOS 17 and later. Select your signing team for a device build. The bundled game and later downloads use the release URL embedded by `tools/pwa.py`.

Set `HADAL_UPDATES = NO` in `platform/ios/Config.xcconfig` for builds that must always load the bundled game. With updates enabled, the app can replace the web game after consent. Changes to Swift or the native bridge still require a new signed app. A native build containing the older updater that omitted `files.json` needs one fresh app build to pick up the fix.

## Verification

Run `node tools/tests/update_unit.mjs` with Node 20+ and Python 3. It builds temporary releases, exercises the updater and save system with simulated browser caches and a simulated native filesystem, checks rollback and ensures damage cannot replace a working bundle.

Run `node tools/tests/update.mjs` with Playwright and Chromium for the browser test. Set `CHROME` to the executable path if necessary. The project check validates Xcode references and resources. It does not compile Swift.

For device testing, save a descent before publishing the second build. Decline the update and verify offline play. Reconnect and accept, interrupt the transfer, then reopen and verify that the download resumes. Start the new version, confirm the same descent and test another offline launch. Test both Home Screen and native builds separately.
