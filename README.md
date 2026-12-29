# خط فرار — نمونهٔ بومی اندروید

این شاخه یک نمونهٔ قابل توسعه در Godot است. نسخهٔ پیشین روی main باقی مانده است. Gradle فقط محتوای native را در بازی می‌گذارد. prepare.py تصاویر آسمان و جاده را از فایل‌های هنری قدیمی استخراج می‌کند. هیچ جاوااسکریپتی در زمان بازی اجرا نمی‌شود. اطلاعات کاربر نسخهٔ پیشین منتقل نمی‌شود.

## Development

Run `npm ci --prefix models --ignore-scripts && node models/bake.mjs && python3 prepare.py` with Node 22 and curl from the repository root, then open native/project.godot in Godot 4.5.1 or later. Arrow keys steer, accelerate and brake. Space activates nitro. Touch controls are intended for landscape phones. The garage uses a custom hatchback and nine third-party meshes with replacement materials and running gear. Pinned source URLs and checksums are in models/sources.json. No manufacturer affiliation is implied. Roads use a common procedural city kit. See native/credits.txt.

Run the simulation only in a clean, temporary profile:
```sh
XDG_DATA_HOME=$(mktemp -d) godot --headless --path native -s test.gd
```
The simulation buys upgrades and cars, spends no real money, checks unlocks and tests duplicate fulfillment. It does not test the Android SDKs or measure rendering performance.

Android build: JDK 17, Android SDK 36, Gradle 8.11.1 and Python 3 on PATH. Run `gradle :app:assembleDebug`. Android embeds Godot 4.5.1 using its Android library. Debug builds are for testing only.

## Economy and integrations

First clear pays twice the repeat payout. Car unlock thresholds depend exclusively on career progress. Upgrades are shared. Retries are free. The first unlocked purchase costs 12,500 coins. The final car costs 1,650,000. Prices need playtesting.

Optional credentials come from user-level Gradle properties or environment variables. Do not commit credentials. The unconfigured build has no active checkout or ads. For the existing application ID ir.neonshift.race configure BAZAAR_RSA (public key) and consumable products kf_15000, kf_60000, kf_180000. Final prices are set in Bazaar. TAPSELL_KEY and TAPSELL_ZONE enable the optional result-screen rewarded video. Configure only app-specific credentials. No keys are passed in the default CI job.

Before production, test install, resume, payments, interrupted consumption, refunds, ad callbacks, offline behavior, Persian text, audio, thermal load and frame pacing on real devices. Add server-side receipt validation and durable account recovery before accepting real payments. Current balances and deduplication are local to this install. Debug signing is not release signing.
