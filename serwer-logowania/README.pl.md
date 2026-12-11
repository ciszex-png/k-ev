# Serwer logowania K-EV (opcjonalny)

*English version: [README.md](README.md)*

Mały serwer, który loguje się do Kia Connect dla aplikacji K-EV **wtedy, gdy Kia zakończy sesję**.
Niczego nie przechowuje: K-EV wysyła e-mail, hasło i PIN do Kia (wpisane w ustawieniach K-EV),
serwer loguje się nimi, oddaje nowe tokeny i o wszystkim zapomina. Hasło nie trafia do logów.

## Adresy

- `GET /`: sprawdzenie, czy działa. Zwraca `"usluga": "K-EV - serwer logowania"`.
- `POST /pakiet`: nagłówek `x-api-key: <KLUCZ_API>`, treść JSON `{"login": "...", "haslo": "...", "pin": "...."}`.
  Zwraca `{"ok": true, "pakiet": {...}}`. Bez e-maila lub hasła odpowiada błędem 400. To samo konto loguje najwyżej raz na 3 minuty.

## Instalacja (serwer VPS z Linuksem, Python 3.12+)

```
mkdir -p /opt/ev6 && cd /opt/ev6           # tu skopiuj serwer.py
python3 -m venv venv
venv/bin/pip install "hyundai_kia_connect_api>=5.2.1" fastapi uvicorn python-dotenv
```

Plik `ustawienia.env` obok `serwer.py`:

```
KLUCZ_API=<długi losowy klucz, np. z: openssl rand -hex 24>
PORT=8000
HOST=::
```

Uruchom serwer jako usługę systemd (`ExecStart=/opt/ev6/venv/bin/python /opt/ev6/serwer.py`) za HTTPS,
na przykład przez pośrednika (proxy) Twojego hostingu.

## Aktualizacja

```
scp -P <port> serwer.py root@<host>:/opt/ev6/serwer.py
ssh -p <port> root@<host> "systemctl restart ev6"
```

## Ustawienia w K-EV (Zepp → K-EV → Ustawienia)

- e-mail i hasło Kia Connect (oraz PIN, jeśli go używasz)
- adres serwera logowania: `https://<twój-adres>`
- klucz serwera: wartość `KLUCZ_API`

## Bezpieczeństwo

- Używaj tylko HTTPS. Część hostingów kończy szyfrowanie na swoim pośredniku, przed Twoim serwerem.
- Nigdy nie wpisuj klucza ani hasła w adres (`?klucz=`), bo serwery zapisują pełne adresy w logach. K-EV wysyła klucz w nagłówku.
- Nie pokazuj nikomu klucza. Kto go zna, może pobrać tokeny do konta, do którego zna hasło.
