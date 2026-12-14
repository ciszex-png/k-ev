# K-EV – control your Kia from your Amazfit watch

*Polska wersja: [README.pl.md](README.pl.md)*

<img src="obrazy/ikona.png" width="120" align="right">

**K-EV** is a Zepp OS app for Amazfit watches that lets you check and control a Kia electric car connected to **Kia Connect (Europe)**.

This repository contains the **user guide**, the **login script** for iPhone and the optional **self-hosted login server**. The watch app itself is installed from the Zepp App Store.

K-EV is an independent project and is not affiliated with Kia Corporation. "Kia" and "Kia Connect" are trademarks of their respective owners.

![K-EV](obrazy/podglad.png)

### ▶️ Watch the demo

[![K-EV demo](obrazy/film.png)](https://youtu.be/pSigtO5RYIM)

More videos: [youtube.com/@k-ev-m4o](https://www.youtube.com/@k-ev-m4o)

## What you can do

- See battery level, range and charging status: time remaining, estimated finish time and charge limit.
- Start or stop climate with your own presets: temperature, duration, defrost, rear window and mirrors, steering wheel.
- Lock and unlock the car. Unlocking is off by default.
- Confirm every command with a second tap. The watch vibrates when the car confirms it.
- Swipe down to wake the car and get fresh data.
- Use the app in 9 languages: English, Polski, Deutsch, Nederlands, Svenska, Español, Português, Suomi, 한국어.
- Try everything in DEMO mode, without a car.

## 1. Install

1. In the Zepp app, open **Device → App Store**, search for **K-EV** and install it on your watch.
2. Open **Device → Apps → K-EV → Settings** in the Zepp app.
3. At the top, choose your **language**.

## 2. Log in to Kia Connect

Your phone talks to Kia Connect directly. The Zepp app cannot complete the Kia login page by itself, so you log in with one of these options.

### Option A – iPhone with Scriptable (no server)

[Scriptable](https://apps.apple.com/app/scriptable/id1405459188) is a free iPhone app that runs small JavaScript programs. K-EV uses it only for the Kia login, which the Zepp app cannot do by itself. The script is short and readable. It talks only to Kia servers and stores nothing.

1. Install **Scriptable** from the App Store.
2. In Scriptable, tap **+**, name the script `Kia logowanie` and paste the contents of [`scriptable/Kia-logowanie.js`](scriptable/Kia-logowanie.js). On GitHub, open the file and use **Copy raw file**.
3. Run it (▶) and enter your Kia Connect e-mail and password. The password is encrypted with Kia's public key and sent only to Kia.
4. The script copies a **login package** (`EV6:...`) to the clipboard and shows "Logged in". In the K-EV settings, tap **Paste login package** and paste it.

Kia ends a session after about 2 hours without use. When the watch shows **"Log in again (Scriptable)"**, run the script again and paste the new package. Option B avoids this.

Scriptable exists only for iPhone. On Android, use Option B.

### Option B – your own login server (automatic)

If you run the small server from [`serwer-logowania`](serwer-logowania/README.md), K-EV renews the Kia session automatically and you never need Scriptable.

1. Set up the server as described in [`serwer-logowania/README.md`](serwer-logowania/README.md). It works on shared hosting with a Python app panel (DirectAdmin, cPanel) or on any Linux VPS. The guide also shows how to generate your server key.
2. In the K-EV settings, fill in:
   - your Kia Connect **e-mail** and **password** (and **PIN**, if you use one),
   - the **login server address** (`https://...`),
   - the **server key** (`KLUCZ_API` from the server).
3. Open K-EV on the watch. The phone logs in through your server.

The server saves nothing to disk. Your e-mail, password and PIN are kept only on your phone and are sent to your server only at login.

### Option C – courtesy access to the author's server

If you cannot run your own server, I may give you access to my login server as a courtesy. Open an [issue](../../issues) or write to me (contact in [PRIVACY.md](PRIVACY.md)), and I will send you the server address and a key. Then fill in the settings as in Option B.

- The server **stores no sensitive data**: your e-mail, password and PIN pass through it only for the moment of logging in to Kia, are not saved and are never written to logs.
- Your login data still passes through my server (and my hosting provider's proxy). Use this option only if you are comfortable with that; otherwise run your own server (Option B) or use Scriptable (Option A).
- This is a free courtesy service with no guarantee of availability. Access can be limited or withdrawn, for example if Kia starts blocking too many logins from one address.

## 3. Settings in the Zepp app (phone)

All K-EV settings are on your phone: **Zepp → Device → Apps → K-EV → Settings**.

<img src="obrazy/ustawienia.png" width="300" align="right" alt="K-EV settings in the Zepp app">

From the top:

- **Status line:** green "Logged in: EV6 (package from …)" means the phone has a valid Kia session. Below it, "Phone part started" shows when the phone side of K-EV last started. If that time is old, or the watch cannot connect, close the Zepp app completely and open it again.
- **Language:** applies to both the watch and this screen.
- **Paste login package:** for Option A (Scriptable). Tap it and paste the `EV6:...` package.
- **Kia Connect PIN:** 4 digits. Some cars need it for climate and lock. It is shown only as "saved".
- **Allow UNLOCKING the car from the watch:** off by default. Turn it on only if you want to unlock from the watch. Locking always works.
- **Automatic login:** for Options B and C. Enter your Kia Connect **e-mail** and **password**, the **login server address** and the **server key**. If the e-mail or password is missing, K-EV shows a warning here and the watch asks you to log in.
- **DEMO mode:** sample data with no car and no login. Useful for trying the app.
- **Log out:** removes the tokens, e-mail and password from the phone.
- **Login log:** the last 15 login and refresh events, with times. If something does not work, take a screenshot of this list when you report a problem. It contains no passwords.

<br clear="right">

## 4. Using the watch

| Action | How |
|---|---|
| Refresh (Kia cloud) | Tap the battery percentage |
| Fresh data from the car | Swipe down from the middle of the screen (up to ~1 min) |
| Climate on/off | Tap the climate icon, then tap again to confirm |
| Lock/unlock | Tap the padlock, then tap again to confirm |
| Climate presets | Tap the gear icon |

<table><tr>
<td align="center"><img src="obrazy/zegarek-1.png" width="160"><br><sub>Main screen</sub></td>
<td align="center"><img src="obrazy/zegarek-2.png" width="160"><br><sub>Climate started</sub></td>
<td align="center"><img src="obrazy/zegarek-3.png" width="160"><br><sub>Charging</sub></td>
<td align="center"><img src="obrazy/zegarek-4.png" width="160"><br><sub>Climate presets</sub></td>
<td align="center"><img src="obrazy/zegarek-5.png" width="160"><br><sub>Climate extras</sub></td>
</tr></table>

## 5. Troubleshooting

- **"No connection – restart Zepp" (iPhone):** this is a known issue in the Zepp app on iOS ([zeppos-samples #90](https://github.com/zepp-health/zeppos-samples/issues/90)). Close the Zepp app completely (swipe it up in the app switcher) and open it again.
- **"Log in again (Scriptable)":** Kia ended the session. Run the script again, or use Option B.
- **The diagnostics log** at the bottom of the K-EV settings shows logins, token refreshes and phone-service starts. Share a screenshot of it when reporting a problem. Never share your `EV6:` package, password or server key.

## Privacy

K-EV has no server of its own, and the developer collects no data. Login data, tokens and the PIN stay on your phone. There are no analytics and no ads. Full text: [PRIVACY.md](PRIVACY.md).

## Support the project

K-EV is free. If it saves you a walk to the car on a cold morning and you would like to thank me for the work, you can buy me a coffee:

<a href="https://buycoffee.to/k-ev" target="_blank"><img src="https://buycoffee.to/static/img/share/share-button-primary--en.png" width="300" alt="Buy a coffee for k-ev at buycoffee.to"></a>

BLIK, card, Apple Pay, Google Pay or bank transfer – no account needed.

Thank you!

## License

The files in this repository (user guide, login script and login server) are released under the MIT License. The K-EV watch app is distributed through the Zepp App Store.
