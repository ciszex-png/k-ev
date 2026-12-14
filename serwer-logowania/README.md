# K-EV login server (optional)

*Polska wersja: [README.pl.md](README.pl.md)*

Kia ends a Kia Connect session after about 2 hours without use. Without a server you then have to run the Scriptable script again. With this small server, K-EV logs in again by itself and you never need to think about it.

**How it works:** when Kia ends the session, K-EV on your phone sends your Kia e-mail, password and PIN to **your** server. The server logs in to Kia, sends the new tokens back and forgets the password. Nothing is written to disk, and the password never appears in the logs. To protect Kia from repeated logins, the last tokens of each account are kept **in memory only** for 3 minutes, then deleted.

## Files

| File | What it is | Needed on |
|---|---|---|
| `serwer.py` | the server itself | everywhere |
| `requirements.txt` | list of Python libraries | everywhere |
| `ustawienia.env.example` | settings template; copy it as `ustawienia.env` | everywhere |
| `passenger_wsgi.py` | start file for a hosting panel | shared hosting only |
| `k-ev.service` | service that starts the server with the system | VPS only |

## Step 1: Create your server key

The key is a password between K-EV and your server. Without it, nobody else can use your server. Make it long and random. Use one of these:

- **Terminal (Linux, macOS, VPS):** `openssl rand -hex 24`
- **Python:** `python3 -c "import secrets; print(secrets.token_urlsafe(24))"`
- **Password manager:** generate a 32-character password with letters and digits only.

Copy `ustawienia.env.example` as **`ustawienia.env`** and put the key in it:

```
KLUCZ_API=your-generated-key
KIA_REGION=1
```

Keep the key private. Do not commit `ustawienia.env` to GitHub.

## Step 2: Install, using one of the two options

You need **HTTPS** and **Python 3.12 or newer**.

### Option 1: Shared hosting with a Python app panel

For example DirectAdmin or cPanel ("Setup Python App" or "Web applications").

1. In the panel, create a Python application:
   - Python version: 3.12 or 3.13
   - Application root: e.g. `k-ev`
   - Application URL: e.g. `your-domain.com/k-ev`
   - Startup file: `passenger_wsgi.py`
   - Entry point: `application`
2. Upload `serwer.py`, `passenger_wsgi.py`, `requirements.txt` and `ustawienia.env` **directly** into the application root. Do not put them in a subfolder.
3. Click **Run Pip Install** and choose `requirements.txt`.
4. Click **Restart**.
5. You do not need to set environment variables in the panel, because the key is read from `ustawienia.env`. If you do set `KLUCZ_API` in the panel, it takes priority over the file.

### Option 2: Linux VPS

For example mikr.us, Hetzner or a Raspberry Pi.

```
sudo mkdir -p /opt/k-ev && cd /opt/k-ev
# copy serwer.py, requirements.txt and ustawienia.env here
python3 -m venv venv
venv/bin/pip install -r requirements.txt
sudo cp k-ev.service /etc/systemd/system/
sudo systemctl enable --now k-ev
```

The server listens on port 8000. Put it behind HTTPS, for example with your provider's proxy, Caddy or nginx. On an IPv6-only VPS such as mikr.us, set `HOST=::` in `ustawienia.env`.

## Step 3: Check that it works

Open your server address in a browser, for example `https://your-domain.com/k-ev`. You should see:

```
{"serwer":"działa","usluga":"K-EV - serwer logowania", ...}
```

## Step 4: Settings in K-EV

In **Zepp → Device → Apps → K-EV → Settings**, under *Automatic login*, enter:

- **Kia Connect e-mail** and **password**, and the **PIN** if you use one,
- **Login server address**: the same address as in Step 3, without a trailing `/`,
- **Server key**: the value of `KLUCZ_API`.

The next time Kia ends the session, the status in the K-EV settings shows *"Logged in automatically via server"*.

## Troubleshooting

| What you see | What to do |
|---|---|
| Page does not open or shows *Service Unavailable* | Check that all files are directly in the application root, run Pip Install again and restart. Look at the error log in the panel. |
| Login log: error 500, *"Na serwerze nie ustawiono KLUCZ_API"* | The server cannot find `ustawienia.env` or the key in it. Check the file name and location, then restart. |
| Login log: error 401, *"Zły klucz API"* | The key in K-EV is different from `KLUCZ_API`. Copy it again and watch for spaces. |
| Login log: error 400 | The e-mail or password is missing in the K-EV settings. |
| Login log: error 502, *"Logowanie do Kia nieudane"* | Wrong e-mail or password, or Kia is temporarily blocking logins. Check by logging in to the Kia Connect app. |

## Updating

Replace `serwer.py` with the new version and restart: **Restart** in the panel, or `sudo systemctl restart k-ev` on a VPS.

## Security

- Use HTTPS only.
- K-EV sends the key in a request header, never in the address. Do not put the key or password in a URL, because web servers log full URLs.
- Anyone with your key can use your server to request tokens for a Kia account, **but only if they also know that account's password**. Still, keep the key secret, and change it if it leaks.
