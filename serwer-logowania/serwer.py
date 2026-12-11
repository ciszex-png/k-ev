"""
Serwer logowania dla aplikacji K-EV (zegarek Amazfit + Kia Connect).

Serwer NICZEGO nie przechowuje: nie ma w nim ani w ustawieniach hasła do Kia.
Gdy Kia zakończy sesję, aplikacja K-EV na telefonie wysyła tu e-mail, hasło i PIN
(wpisane w ustawieniach K-EV). Serwer loguje się nimi do Kia, oddaje nowe tokeny
i od razu o nich zapomina. Hasło nie trafia do logów.

Ustawienia (plik ustawienia.env obok skryptu):
  KLUCZ_API      - klucz, który trzeba podać w ustawieniach K-EV (wymagany)
  PORT, HOST     - na mikr.us: PORT=8000, HOST=::
  KIA_REGION     - 1 = Europa (domyślnie)
  PAKIET_ODSTEP  - najkrótszy odstęp między logowaniami tego samego konta (s), domyślnie 180
"""

import datetime as dt
import hashlib
import logging
import os
import threading
import time

import uvicorn
from dotenv import load_dotenv
from fastapi import Body, FastAPI, Header, HTTPException, Query

FOLDER = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(FOLDER, "ustawienia.env"))

KLUCZ_API = os.getenv("KLUCZ_API", "")
KIA_REGION = int(os.getenv("KIA_REGION", "1"))
PORT = int(os.getenv("PORT", "8000"))
HOST = os.getenv("HOST", "0.0.0.0")
PAKIET_ODSTEP = int(os.getenv("PAKIET_ODSTEP", "180"))

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("k-ev")

app = FastAPI(title="K-EV - serwer logowania")

_blokada = threading.Lock()
_ostatnie = {}  # skrót e-maila -> (czas, pakiet); tylko w pamięci, przez PAKIET_ODSTEP sekund


def _sprawdz_klucz(klucz_naglowek, klucz_parametr):
    if not KLUCZ_API:
        raise HTTPException(status_code=500, detail="Na serwerze nie ustawiono KLUCZ_API")
    if KLUCZ_API not in (klucz_naglowek, klucz_parametr):
        raise HTTPException(status_code=401, detail="Zły klucz API")


def _bez_bearer(t):
    return (t or "").replace("Bearer ", "", 1)


def _nowy_pakiet(login, haslo, pin):
    from hyundai_kia_connect_api import VehicleManager

    vm = VehicleManager(region=KIA_REGION, brand=1, username=login, password=haslo, pin=pin or "", language="pl")
    vm.check_and_refresh_token()
    t = vm.token
    auta = list(vm.vehicles.values())
    if not auta:
        raise RuntimeError("Na koncie Kia Connect nie ma żadnego samochodu")
    auto = auta[0]
    if not t.cci_access_token or not t.refresh_token or not t.device_id:
        raise RuntimeError("Kia nie oddała kompletu tokenów (zaktualizuj bibliotekę na serwerze)")
    teraz = int(time.time() * 1000)
    wazny = t.valid_until
    if wazny and wazny.tzinfo is None:
        wazny = wazny.replace(tzinfo=dt.timezone.utc)
    ccs_do = int(wazny.timestamp() * 1000) if wazny and wazny.year > 2000 else teraz + 3000 * 1000
    return {
        "v": 1,
        "deviceId": t.device_id,
        "vehicleId": auto.id,
        "nazwa": auto.name or "EV6",
        "ccs2": 1 if getattr(auto, "ccu_ccs2_protocol_support", 0) else 0,
        "cci": {
            "accessToken": _bez_bearer(t.cci_access_token),
            "refreshToken": t.refresh_token,
            "exchangeableAccessToken": t.exchangeable_token or "",
            "exchangeableRefreshToken": t.exchangeable_refresh_token or "",
            "nonCcsToken": t.non_ccs_token or "",
            "nonCcsRefreshToken": t.non_ccs_refresh_token or "",
            "idToken": t.id_token or "",
        },
        "ccs": "Bearer " + _bez_bearer(t.access_token),
        "ccsWaznyDo": ccs_do,
        "zalogowano": teraz,
        "zrodlo": "serwer",
    }


@app.post("/pakiet")
def pakiet(
    dane: dict | None = Body(default=None),
    x_api_key: str | None = Header(default=None),
    klucz: str | None = Query(default=None),
):
    """Świeży pakiet logowania dla aplikacji K-EV (dane logowania przychodzą z telefonu)."""
    _sprawdz_klucz(x_api_key, klucz)
    dane = dane or {}
    login = str(dane.get("login") or "").strip()
    haslo = str(dane.get("haslo") or "")
    pin = str(dane.get("pin") or "").strip()
    if not login or not haslo:
        raise HTTPException(status_code=400, detail="Brak e-maila lub hasla - wpisz je w ustawieniach K-EV")
    skrot = hashlib.sha256(login.lower().encode()).hexdigest()[:12]
    with _blokada:
        ostatni = _ostatnie.get(skrot)
        if ostatni and time.time() - ostatni[0] < PAKIET_ODSTEP:
            log.info("Pakiet: oddaję ostatni (z %.0f s temu)", time.time() - ostatni[0])
            return {"ok": True, "pakiet": ostatni[1]}
        try:
            p = _nowy_pakiet(login, haslo, pin)
        except Exception as e:  # bez hasła w odpowiedzi i w logach
            tekst = str(e).replace(haslo, "***")
            log.warning("Pakiet: logowanie nieudane: %s", tekst[:200])
            raise HTTPException(status_code=502, detail=f"Logowanie do Kia nieudane: {tekst[:150]}")
        # stare wpisy (innych kont) od razu wyrzucamy z pamięci
        for k in [k for k, v in _ostatnie.items() if time.time() - v[0] >= PAKIET_ODSTEP]:
            del _ostatnie[k]
        _ostatnie[skrot] = (time.time(), p)
        log.info("Pakiet: nowe logowanie OK (auto %s)", p["nazwa"])
        return {"ok": True, "pakiet": p}


@app.get("/")
def start():
    return {"serwer": "działa", "usluga": "K-EV - serwer logowania", "pakiet_dla_k_ev": "/pakiet (POST)"}


if __name__ == "__main__":
    uvicorn.run(app, host=HOST, port=PORT)
