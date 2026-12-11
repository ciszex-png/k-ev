// =====================================================================
//  K-EV - LOGOWANIE (Scriptable na iPhonie)
//
//  Loguje się do Kia Connect i kopiuje do schowka "pakiet logowania"
//  (EV6:...), który wklejasz w ustawieniach aplikacji K-EV w Zepp.
//  Hasło jest szyfrowane RSA i trafia WYŁĄCZNIE do serwerów Kia.
//  Skrypt niczego nie zapisuje. Uruchamiaj go, gdy aplikacja poprosi
//  o ponowne zalogowanie.
// =====================================================================

// ---------- stałe Kia EU (z biblioteki hyundai_kia_connect_api) ----------
const KIA = {
  api: "https://prd.eu-ccapi.kia.com:8080/api/v1/spa/",
  appId: "a2b8469b-30a3-4361-8e13-6fceea8fbe74",
  serviceId: "fdc85c00-0a2f-4c64-bcb4-2cfb1500730a",
  cfb: "wLTVxwidmH8CfJYBWSnHD6E0huk0ozdiuygB4hLkM5XCgzAL1Dk5sE36d/bx5PFMbZs=",
  loginHost: "https://idpconnect-eu.kia.com",
  oneappClientId: "01b36c86-79e8-486c-8009-15f2ad88d670",
  oneappRedirect: "https://oneapp.kia.com/redirect",
  cciApi: "https://cci-api-eu.kia.com",
  packageId: "com.kia.oneapp.eu",
  fpKlucze: ["yb4Z1n2nlKe", "ukNilE7QEdb", "KB34nStPVa"],
};
const UA_PRZEGLADARKA =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) " +
  "Chrome/120.0.0.0 Mobile Safari/537.36_CCS_APP_AOS";

// ---------- narzędzia: base64, utf8, hex ----------
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function base64NaBajty(t) {
  t = t.replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/]/g, "");
  const w = [];
  let buf = 0, bity = 0;
  for (const ch of t) {
    buf = (buf << 6) | B64.indexOf(ch);
    bity += 6;
    if (bity >= 8) { bity -= 8; w.push((buf >> bity) & 255); }
  }
  return w;
}
function bajtyNaBase64(b) {
  let w = "";
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
    w += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
    w += i + 1 < b.length ? B64[(n >> 6) & 63] : "=";
    w += i + 2 < b.length ? B64[n & 63] : "=";
  }
  return w;
}
function utf8(t) {
  const b = [];
  for (let i = 0; i < t.length; i++) {
    let c = t.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < t.length) c = 0x10000 + ((c - 0xd800) << 10) + (t.charCodeAt(++i) - 0xdc00);
    if (c < 0x80) b.push(c);
    else if (c < 0x800) b.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) b.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else b.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return b;
}
const hex = (b) => b.map((x) => (x < 16 ? "0" : "") + x.toString(16)).join("");
function losoweHex(n) {
  let s = "";
  for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 16).toString(16);
  return s;
}
function uuid4() {
  const h = losoweHex(32).split("");
  h[12] = "4";
  h[16] = "89ab"[Math.floor(Math.random() * 4)];
  const s = h.join("");
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
}

// ---------- SHA-256 / HMAC (podpis X-Fingerprint) ----------
const K256 = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
function sha256(dane) {
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const m = dane.slice();
  const bity = dane.length * 8;
  m.push(0x80);
  while (m.length % 64 !== 56) m.push(0);
  const wys = Math.floor(bity / 0x100000000);
  m.push((wys >>> 24) & 255, (wys >>> 16) & 255, (wys >>> 8) & 255, wys & 255);
  m.push((bity >>> 24) & 255, (bity >>> 16) & 255, (bity >>> 8) & 255, bity & 255);
  const w = new Array(64);
  const r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < m.length; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = (m[o + 4 * i] << 24) | (m[o + 4 * i + 1] << 16) | (m[o + 4 * i + 2] << 8) | m[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) {
      const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + w[i]) | 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
    h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
  }
  const wy = [];
  for (const x of h) wy.push((x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255);
  return wy;
}
function hmacSha256Hex(klucz, tekst) {
  let k = utf8(klucz);
  if (k.length > 64) k = sha256(k);
  while (k.length < 64) k.push(0);
  return hex(sha256(k.map((x) => x ^ 0x5c).concat(sha256(k.map((x) => x ^ 0x36).concat(utf8(tekst))))));
}

// ---------- RSA PKCS#1 v1.5 (szyfrowanie hasła kluczem publicznym Kia) ----------
function bajtyNaBigInt(b) {
  return b.length ? BigInt("0x" + hex(b)) : 0n;
}
function potegaModulo(podstawa, wykladnik, modul) {
  let wynik = 1n;
  podstawa %= modul;
  while (wykladnik > 0n) {
    if (wykladnik & 1n) wynik = (wynik * podstawa) % modul;
    podstawa = (podstawa * podstawa) % modul;
    wykladnik >>= 1n;
  }
  return wynik;
}
function rsaPkcs1Hex(nB64url, eB64url, tekst) {
  const nB = base64NaBajty(nB64url);
  while (nB.length && nB[0] === 0) nB.shift();
  const k = nB.length;
  const msg = utf8(tekst);
  if (msg.length > k - 11) throw new Error("haslo za dlugie dla RSA");
  const ps = [];
  while (ps.length < k - 3 - msg.length) {
    const x = Math.floor(Math.random() * 255) + 1; // bajty niezerowe
    ps.push(x);
  }
  const em = [0, 2].concat(ps, [0], msg);
  const c = potegaModulo(bajtyNaBigInt(em), bajtyNaBigInt(base64NaBajty(eB64url)), bajtyNaBigInt(nB));
  let h = c.toString(16);
  while (h.length < k * 2) h = "0" + h;
  return h;
}

// ---------- nagłówki Kia ----------
function stampKia() {
  const cfb = base64NaBajty(KIA.cfb);
  const surowe = utf8(`${KIA.appId}:${Math.floor(Date.now() / 1000)}`);
  const n = Math.min(cfb.length, surowe.length);
  const w = [];
  for (let i = 0; i < n; i++) w.push(cfb[i] ^ surowe[i]);
  return bajtyNaBase64(w);
}
function strefa() {
  const min = -new Date().getTimezoneOffset();
  const a = Math.abs(min);
  return (min >= 0 ? "+" : "-") + String(Math.floor(a / 60)).padStart(2, "0") + ":" + String(a % 60).padStart(2, "0");
}
function naglowkiCci(deviceId, body = "") {
  const h = {
    "client-id": KIA.packageId,
    "client-name": "KiaEU",
    "client-version": "1.4.0",
    "client-os-code": "android",
    "client-os-version": "14",
    "client-device-id": deviceId,
    "client-device-model": "SM-S918B",
    "client-notification-provider-type": "FCM",
    locale: "PL",
    timezone: strefa(),
    "App-Request-Id": losoweHex(24).toUpperCase() + "_" + deviceId.replace(/-/g, "") + "_AOS",
    "X-Brand": "Kia",
    "X-Region": "eu",
    "User-Agent": "okhttp/4.12.0",
    Accept: "*/*",
    "Accept-Language": "pl",
  };
  h["X-Timestamp"] = String(Date.now());
  const toz = KIA.packageId + "KiaEU" + "1.4.0" + "android";
  h["X-Fingerprint"] = hmacSha256Hex(toz + KIA.fpKlucze.join(""), toz + "14" + h["X-Timestamp"] + body.replace(/\s+/g, ""));
  return h;
}
function naglowkiCcapi(deviceId, ccsToken) {
  const h = {
    "ccsp-service-id": KIA.serviceId,
    "ccsp-application-id": KIA.appId,
    Stamp: stampKia(),
    "User-Agent": "okhttp/3.12.0",
  };
  if (deviceId) h["ccsp-device-id"] = deviceId;
  if (ccsToken) h.Authorization = ccsToken;
  return h;
}

// ---------- ciasteczka (na wypadek, gdyby nie były przenoszone automatycznie) ----------
const ciastka = {};
function zapamietajCiastka(req) {
  for (const c of (req.response && req.response.cookies) || []) ciastka[c.name] = c.value;
}
const naglowekCiastek = () => Object.entries(ciastka).map(([k, v]) => `${k}=${v}`).join("; ");

async function zapytanie(url, { method = "GET", headers = {}, body = null, bezPrzekierowan = false } = {}) {
  const req = new Request(url);
  req.method = method;
  req.headers = headers;
  req.timeoutInterval = 30;
  if (body !== null) req.body = body;
  let przekierowanie = null;
  if (bezPrzekierowan) {
    req.onRedirect = (r) => {
      przekierowanie = r.url;
      return null; // zatrzymaj - potrzebujemy adresu z kodem
    };
  }
  let tekst = "";
  try {
    tekst = await req.loadString();
  } catch (e) {
    // zatrzymane przekierowanie może dać błąd - ważne, że mamy adres z kodem
    if (!przekierowanie) throw e;
  }
  zapamietajCiastka(req);
  let json = null;
  try { json = JSON.parse(tekst); } catch (e) { /* nie JSON */ }
  const naglowki = (req.response && req.response.headers) || {};
  const location = naglowki.Location || naglowki.location || null;
  return { status: req.response && req.response.statusCode, tekst, json, przekierowanie: przekierowanie || location };
}

// ---------- TEST ----------
const linie = [];
let ok = true;
async function krok(nazwa, fn) {
  if (!ok) { linie.push(`${nazwa}: pominiete`); return null; }
  try {
    const [opis, wynik] = await fn();
    linie.push(`${nazwa}: ${opis}`);
    return wynik;
  } catch (e) {
    ok = false;
    linie.push(`${nazwa}: BLAD ${String((e && e.message) || e).slice(0, 120)}`);
    return null;
  }
}

const pytanie = new Alert();
pytanie.title = "Logowanie Kia - K-EV";
pytanie.message = "Dane trafiają tylko do serwerów Kia. Skrypt niczego nie zapisuje.";
pytanie.addTextField("E-mail Kia Connect");
pytanie.addSecureTextField("Hasło");
pytanie.addAction("Zaloguj");
pytanie.addCancelAction("Anuluj");
if ((await pytanie.presentAlert()) === -1) Script.complete();
const email = pytanie.textFieldValue(0).trim();
const haslo = pytanie.textFieldValue(1);

// 1. identyfikator urządzenia
const deviceId = await krok("1 Urzadzenie", async () => {
  try {
    const r = await zapytanie(KIA.api + "notifications/register", {
      method: "POST",
      headers: { ...naglowkiCcapi(), "Content-Type": "application/json;charset=UTF-8" },
      body: JSON.stringify({ pushRegId: losoweHex(64), pushType: "APNS", uuid: uuid4() }),
    });
    const id = r.json && r.json.resMsg && r.json.resMsg.deviceId;
    if (id) return ["TAK (zarejestrowane)", id];
  } catch (e) { /* jak w bibliotece: zapasowo losowy */ }
  return ["TAK (losowe id)", uuid4()];
});

// 2. strona logowania (ciasteczka sesji)
await krok("2 Strona logowania", async () => {
  const url = `${KIA.loginHost}/auth/api/v2/user/oauth2/authorize?response_type=code&client_id=${KIA.oneappClientId}` +
    `&redirect_uri=${encodeURIComponent(KIA.oneappRedirect)}&lang=en&state=ccsp&country=de`;
  const r = await zapytanie(url, { headers: { "User-Agent": UA_PRZEGLADARKA } });
  if (/abusing/i.test(r.tekst || "")) throw new Error("zablokowane przez WAF Kia");
  return [`TAK (status ${r.status}, ciastek ${Object.keys(ciastka).length})`, true];
});

// 3. klucz RSA
const jwk = await krok("3 Klucz RSA", async () => {
  const r = await zapytanie(`${KIA.loginHost}/auth/api/v1/accounts/certs`, {
    headers: { "User-Agent": UA_PRZEGLADARKA, Cookie: naglowekCiastek() },
  });
  const k = r.json && r.json.retValue;
  if (!k || !k.n) throw new Error(`brak klucza (status ${r.status})`);
  return [`TAK (kid ${String(k.kid).slice(0, 8)})`, k];
});

// 4. logowanie - odczytujemy kod z przekierowania
const kod = await krok("4 Logowanie", async () => {
  const pola = {
    client_id: KIA.oneappClientId,
    encryptedPassword: "true",
    password: rsaPkcs1Hex(jwk.n, jwk.e, haslo),
    redirect_uri: KIA.oneappRedirect,
    scope: "",
    nonce: "",
    state: "ccsp",
    username: email,
    connector_session_key: "",
    kid: jwk.kid || "",
    _csrf: "",
  };
  const body = Object.entries(pola).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
  const r = await zapytanie(`${KIA.loginHost}/auth/account/signin`, {
    method: "POST",
    headers: { "User-Agent": UA_PRZEGLADARKA, "Content-Type": "application/x-www-form-urlencoded", Cookie: naglowekCiastek() },
    body,
    bezPrzekierowan: true,
  });
  const adres = r.przekierowanie || "";
  const m = adres.match(/[?&]code=([^&]+)/);
  if (!m) {
    const e = adres.match(/error_description=([^&]+)/);
    throw new Error(e ? decodeURIComponent(e[1].replace(/\+/g, " ")) : `brak kodu (status ${r.status}, ${adres.slice(0, 60) || "bez przekierowania"})`);
  }
  return ["TAK (kod otrzymany)", decodeURIComponent(m[1])];
});

// 5. kod -> tokeny CCI
const cci = await krok("5 Tokeny CCI", async () => {
  const r = await zapytanie(`${KIA.cciApi}/auth/v1/token?code=${encodeURIComponent(kod)}`, {
    method: "POST",
    headers: naglowkiCci(deviceId),
  });
  if (!r.json || !r.json.accessToken) throw new Error(`status ${r.status} ${(r.tekst || "").slice(0, 80)}`);
  return ["TAK", r.json];
});

// 6. CCI -> token CCS (do odczytu i komend auta)
const ccs = await krok("6 Token CCS", async () => {
  const h = naglowkiCci(deviceId);
  h.authorization = "Bearer " + String(cci.accessToken).replace(/^Bearer /, "");
  h.Authentication = cci.nonCcsToken || "";
  if (cci.exchangeableAccessToken) {
    h["exchangeable-token"] = cci.exchangeableAccessToken;
    h["non-ccs-token"] = cci.nonCcsToken || "";
  }
  const r = await zapytanie(`${KIA.cciApi}/auth/v1/token-exchange?serviceType=CCS`, { method: "POST", headers: h });
  const t = r.json && (r.json.accessToken || r.json.ccsAccessToken);
  if (!t) throw new Error(`status ${r.status} ${(r.tekst || "").slice(0, 80)}`);
  return [`TAK (wazny ${r.json.expiresTime || "?"} s)`, "Bearer " + t];
});

// 7. lista aut
const auto = await krok("7 Lista aut", async () => {
  const r = await zapytanie(KIA.api + "vehicles", { headers: naglowkiCcapi(deviceId, ccs) });
  const v = r.json && r.json.resMsg && r.json.resMsg.vehicles && r.json.resMsg.vehicles[0];
  if (!v) throw new Error(`status ${r.status} ${(r.tekst || "").slice(0, 80)}`);
  return [`TAK (${v.nickname || v.vehicleName})`, v];
});

// 8. odczyt baterii (sprawdzenie, że tokeny działają)
await krok("8 Odczyt auta", async () => {
  const h = naglowkiCcapi(deviceId, ccs);
  h.Ccuccs2protocolsupport = String(auto.ccuCCS2ProtocolSupport || 0);
  const r = await zapytanie(KIA.api + "vehicles/" + auto.vehicleId + "/ccs2/carstatus/latest", { headers: h });
  const v = r.json && r.json.resMsg && r.json.resMsg.state && r.json.resMsg.state.Vehicle;
  const soc = v && v.Green && v.Green.BatteryManagement && v.Green.BatteryManagement.BatteryRemain &&
    v.Green.BatteryManagement.BatteryRemain.Ratio;
  if (soc === undefined) throw new Error(`status ${r.status} ${(r.tekst || "").slice(0, 80)}`);
  return [`TAK, bateria ${soc}%`, true];
});

// 9. pakiet logowania -> schowek
if (ok) {
  const pakiet = {
    v: 1,
    deviceId,
    vehicleId: auto.vehicleId,
    nazwa: auto.nickname || auto.vehicleName || "EV6",
    ccs2: Number(auto.ccuCCS2ProtocolSupport || 0),
    cci: {
      accessToken: cci.accessToken,
      refreshToken: cci.refreshToken,
      exchangeableAccessToken: cci.exchangeableAccessToken || "",
      exchangeableRefreshToken: cci.exchangeableRefreshToken || "",
      nonCcsToken: cci.nonCcsToken || "",
      nonCcsRefreshToken: cci.nonCcsRefreshToken || "",
      idToken: cci.idToken || "",
    },
    ccs,
    ccsWaznyDo: Date.now() + 50 * 60 * 1000,
    zalogowano: Date.now(),
  };
  Pasteboard.copy("EV6:" + bajtyNaBase64(utf8(JSON.stringify(pakiet))));
  linie.push("9 Pakiet: SKOPIOWANY do schowka");
}

const wynik = new Alert();
wynik.title = ok ? "Zalogowano" : "Logowanie nieudane";
wynik.message = linie.join("\n") + (ok
  ? "\n\nTeraz: Zepp -> Urzadzenie -> aplikacje -> K-EV -> Ustawienia -> 'Wklej pakiet logowania' -> wklej."
  : "");
wynik.addAction("OK");
await wynik.presentAlert();
Script.complete();
