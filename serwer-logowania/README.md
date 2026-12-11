# K-EV login server (optional)

*Polska wersja: [README.pl.md](README.pl.md)*

A tiny server that logs in to Kia Connect for the K-EV app **when Kia ends the session**.
It stores nothing: K-EV sends the Kia e-mail, password and PIN (entered in the K-EV settings),
the server logs in, returns fresh tokens and forgets everything. The password is never written to logs.

## Endpoints

- `GET /`: health check, returns `"usluga": "K-EV - serwer logowania"`.
- `POST /pakiet`: header `x-api-key: <KLUCZ_API>`, JSON body `{"login": "...", "haslo": "...", "pin": "...."}`.
  Returns `{"ok": true, "pakiet": {...}}`. Without an e-mail or password it returns 400. The same account is logged in at most once per 3 minutes.

## Install (Linux VPS, Python 3.12+)

```
mkdir -p /opt/ev6 && cd /opt/ev6           # copy serwer.py here
python3 -m venv venv
venv/bin/pip install "hyundai_kia_connect_api>=5.2.1" fastapi uvicorn python-dotenv
```

`ustawienia.env` next to `serwer.py`:

```
KLUCZ_API=<long random key, e.g. from: openssl rand -hex 24>
PORT=8000
HOST=::
```

Run it as a systemd service (`ExecStart=/opt/ev6/venv/bin/python /opt/ev6/serwer.py`) behind HTTPS,
for example with your hosting's reverse proxy.

## Update

```
scp -P <port> serwer.py root@<host>:/opt/ev6/serwer.py
ssh -p <port> root@<host> "systemctl restart ev6"
```

## Settings in K-EV (Zepp → K-EV → Settings)

- Kia Connect e-mail and password (and PIN, if you use one)
- Login server address: `https://<your-address>`
- Server key: the value of `KLUCZ_API`

## Security

- Use HTTPS only. Note that some hosting proxies terminate HTTPS before your server.
- Never put the key or password in a URL (`?klucz=`): web servers log full URLs. K-EV sends the key in a header.
- Keep the key secret; anyone with it can request tokens for an account they know the password of.
