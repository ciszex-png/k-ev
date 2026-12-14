# Serwer logowania K-EV (opcjonalny)

*English version: [README.md](README.md)*

Kia kończy sesję Kia Connect po ok. 2 godzinach bez używania. Bez serwera trzeba wtedy ponownie uruchomić skrypt w Scriptable. Z tym małym serwerem K-EV loguje się ponownie sam i nie musisz o tym pamiętać.

**Jak to działa:** gdy Kia zakończy sesję, K-EV na telefonie wysyła e-mail, hasło i PIN do Kia na **Twój** serwer. Serwer loguje się do Kia, odsyła nowe tokeny i zapomina hasło. Nic nie jest zapisywane na dysku, a hasło nigdy nie trafia do logów. Żeby nie logować się do Kia zbyt często, ostatnie tokeny każdego konta są trzymane **tylko w pamięci** przez 3 minuty, a potem usuwane.

## Pliki

| Plik | Co to jest | Potrzebny na |
|---|---|---|
| `serwer.py` | sam serwer | wszędzie |
| `requirements.txt` | lista bibliotek Pythona | wszędzie |
| `ustawienia.env.example` | wzór ustawień; skopiuj go jako `ustawienia.env` | wszędzie |
| `passenger_wsgi.py` | plik startowy dla panelu hostingu | tylko hosting współdzielony |
| `k-ev.service` | usługa, która uruchamia serwer razem z systemem | tylko VPS |

## Krok 1: Wygeneruj klucz serwera

Klucz to hasło między K-EV a Twoim serwerem. Bez niego nikt inny nie skorzysta z Twojego serwera. Powinien być długi i losowy. Wygeneruj go jednym ze sposobów:

- **Terminal (Linux, macOS, VPS):** `openssl rand -hex 24`
- **Python:** `python3 -c "import secrets; print(secrets.token_urlsafe(24))"`
- **Menedżer haseł:** wygeneruj hasło z 32 znaków, tylko litery i cyfry.

Skopiuj `ustawienia.env.example` jako **`ustawienia.env`** i wpisz w nim klucz:

```
KLUCZ_API=twój-wygenerowany-klucz
KIA_REGION=1
```

Nie pokazuj nikomu klucza i nie wrzucaj pliku `ustawienia.env` na GitHub.

## Krok 2: Instalacja, jednym z dwóch sposobów

Potrzebujesz **HTTPS** i **Pythona 3.12 lub nowszego**.

### Sposób 1: Hosting współdzielony z panelem aplikacji Python

Na przykład DirectAdmin albo cPanel („Aplikacje internetowe” lub „Setup Python App”).

1. W panelu utwórz aplikację Python:
   - Wersja Python: 3.12 lub 3.13
   - Katalog główny aplikacji: np. `k-ev`
   - URL aplikacji: np. `twoja-domena.pl/k-ev`
   - Plik startowy aplikacji: `passenger_wsgi.py`
   - Punkt wejścia aplikacji: `application`
2. Wgraj `serwer.py`, `passenger_wsgi.py`, `requirements.txt` i `ustawienia.env` **bezpośrednio** do katalogu głównego aplikacji, nie do podfolderu.
3. Kliknij **Uruchom Pip Install** i wybierz `requirements.txt`.
4. Kliknij **Uruchom ponownie**.
5. Zmiennych środowiskowych w panelu nie trzeba ustawiać, bo klucz jest czytany z `ustawienia.env`. Jeśli ustawisz w panelu `KLUCZ_API`, ma on pierwszeństwo przed plikiem.

### Sposób 2: Serwer VPS z Linuksem

Na przykład mikr.us, Hetzner albo Raspberry Pi.

```
sudo mkdir -p /opt/k-ev && cd /opt/k-ev
# skopiuj tu serwer.py, requirements.txt i ustawienia.env
python3 -m venv venv
venv/bin/pip install -r requirements.txt
sudo cp k-ev.service /etc/systemd/system/
sudo systemctl enable --now k-ev
```

Serwer nasłuchuje na porcie 8000. Udostępnij go przez HTTPS, np. przez proxy dostawcy, Caddy albo nginx. Na VPS tylko z IPv6, np. na mikr.us, wpisz w `ustawienia.env` `HOST=::`.

## Krok 3: Sprawdź, czy działa

Otwórz adres serwera w przeglądarce, np. `https://twoja-domena.pl/k-ev`. Powinieneś zobaczyć:

```
{"serwer":"działa","usluga":"K-EV - serwer logowania", ...}
```

## Krok 4: Ustawienia w K-EV

W **Zepp → Urządzenie → Aplikacje → K-EV → Ustawienia**, w części *Automatyczne logowanie*, wpisz:

- **e-mail** i **hasło** do Kia Connect oraz **PIN**, jeśli go używasz,
- **adres serwera logowania**: ten sam co w kroku 3, bez `/` na końcu,
- **klucz serwera**: wartość `KLUCZ_API`.

Gdy Kia następnym razem zakończy sesję, status w ustawieniach K-EV pokaże *„Zalogowano automatycznie przez serwer”*.

## Gdy coś nie działa

| Co widzisz | Co zrobić |
|---|---|
| Strona się nie otwiera albo pokazuje *Service Unavailable* | Sprawdź, czy wszystkie pliki są bezpośrednio w katalogu głównym aplikacji. Uruchom ponownie Pip Install i zrestartuj aplikację. Zajrzyj do logu błędów w panelu. |
| Dziennik logowania: błąd 500, *„Na serwerze nie ustawiono KLUCZ_API”* | Serwer nie widzi pliku `ustawienia.env` albo klucza w nim. Sprawdź nazwę i miejsce pliku, potem zrestartuj aplikację. |
| Dziennik logowania: błąd 401, *„Zły klucz API”* | Klucz w K-EV różni się od `KLUCZ_API`. Skopiuj go jeszcze raz i uważaj na spacje. |
| Dziennik logowania: błąd 400 | W ustawieniach K-EV brakuje e-maila albo hasła. |
| Dziennik logowania: błąd 502, *„Logowanie do Kia nieudane”* | Zły e-mail lub hasło albo Kia chwilowo blokuje logowania. Sprawdź, logując się w aplikacji Kia Connect. |

## Aktualizacja

Podmień `serwer.py` na nową wersję i zrestartuj serwer: **Uruchom ponownie** w panelu albo `sudo systemctl restart k-ev` na VPS.

## Bezpieczeństwo

- Używaj tylko HTTPS.
- K-EV wysyła klucz w nagłówku zapytania, nigdy w adresie. Nie wpisuj klucza ani hasła w adres URL, bo serwery zapisują pełne adresy w logach.
- Ktoś, kto ma Twój klucz, może przez Twój serwer pobierać tokeny konta Kia, **ale tylko jeśli zna też hasło do tego konta**. Mimo to nie udostępniaj klucza, a jeśli wycieknie, zmień go.
