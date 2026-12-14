# K-EV – steruj swoją Kią z zegarka Amazfit

*English version: [README.md](README.md)*

<img src="obrazy/ikona.png" width="120" align="right">

**K-EV** to aplikacja Zepp OS dla zegarków Amazfit. Pozwala sprawdzać stan elektrycznego auta Kia podłączonego do **Kia Connect (Europa)** i sterować nim z zegarka.

W tym repozytorium jest **instrukcja dla użytkownika**, **skrypt logowania** dla iPhone'a i opcjonalny **własny serwer logowania**. Samą aplikację na zegarek instaluje się ze sklepu Zepp.

K-EV jest niezależnym projektem i nie jest powiązany z Kia Corporation. „Kia” i „Kia Connect” są znakami towarowymi ich właścicieli.

![K-EV](obrazy/podglad.png)

### ▶️ Zobacz film

[![K-EV demo](obrazy/film.png)](https://youtu.be/pSigtO5RYIM)

Więcej filmów: [youtube.com/@k-ev-m4o](https://www.youtube.com/@k-ev-m4o)

## Co potrafi

- Pokazuje poziom baterii, zasięg i ładowanie: czas do końca, godzinę zakończenia i limit.
- Włącza i wyłącza grzanie lub klimatyzację według własnych nastaw: temperatura, czas, odszranianie, tylna szyba z lusterkami, kierownica.
- Zamyka i otwiera auto. Otwieranie jest domyślnie wyłączone.
- Każdą komendę trzeba potwierdzić drugim dotknięciem. Gdy auto potwierdzi wykonanie, zegarek wibruje.
- Po przeciągnięciu ekranu w dół budzi auto i pobiera świeże dane.
- Działa w 9 językach: English, Polski, Deutsch, Nederlands, Svenska, Español, Português, Suomi, 한국어.
- Ma tryb DEMO, w którym wszystko wypróbujesz bez auta.

## 1. Instalacja

1. W aplikacji Zepp otwórz **Urządzenie → Sklep z aplikacjami**, wyszukaj **K-EV** i zainstaluj na zegarku.
2. Otwórz w Zepp **Urządzenie → Aplikacje → K-EV → Ustawienia**.
3. Na górze wybierz **język**.

## 2. Logowanie do Kia Connect

Telefon łączy się z Kia Connect bezpośrednio. Aplikacja Zepp nie potrafi sama przejść przez stronę logowania Kia, dlatego logujesz się na jeden z dwóch sposobów.

### Sposób A: iPhone ze Scriptable (bez serwera)

[Scriptable](https://apps.apple.com/app/scriptable/id1405459188) to darmowa aplikacja na iPhone'a, która uruchamia małe programy w JavaScripcie. K-EV używa jej tylko do logowania do Kia, bo tego aplikacja Zepp nie potrafi sama. Skrypt jest krótki i czytelny, łączy się wyłącznie z serwerami Kia i niczego nie zapisuje.

1. Zainstaluj **Scriptable** z App Store.
2. W Scriptable stuknij **+**, nazwij skrypt `Kia logowanie` i wklej do niego treść pliku [`scriptable/Kia-logowanie.js`](scriptable/Kia-logowanie.js). Na GitHubie otwórz plik i użyj przycisku **Copy raw file**.
3. Uruchom skrypt (▶) i podaj e-mail oraz hasło do Kia Connect. Hasło jest szyfrowane kluczem publicznym Kia i trafia wyłącznie do Kia.
4. Skrypt skopiuje do schowka **pakiet logowania** (`EV6:...`) i pokaże „Zalogowano”. W ustawieniach K-EV stuknij **Wklej pakiet logowania** i wklej go.

Kia kończy sesję po około 2 godzinach bez używania. Gdy zegarek pokaże **„Zaloguj ponownie (Scriptable)”**, uruchom skrypt jeszcze raz i wklej nowy pakiet. Sposób B pozwala tego uniknąć.

Scriptable jest tylko na iPhone'a. Na Androidzie skorzystaj ze sposobu B.

### Sposób B: własny serwer logowania (automatycznie)

Jeśli uruchomisz mały serwer z folderu [`serwer-logowania`](serwer-logowania/README.pl.md), K-EV sam odnawia sesję Kia i Scriptable nie jest potrzebny.

1. Postaw serwer według instrukcji w [`serwer-logowania/README.pl.md`](serwer-logowania/README.pl.md). Działa na hostingu współdzielonym z panelem aplikacji Python (DirectAdmin, cPanel) albo na dowolnym VPS z Linuksem. Instrukcja pokazuje też, jak wygenerować klucz serwera.
2. W ustawieniach K-EV wpisz:
   - **e-mail** i **hasło** do Kia Connect (oraz **PIN**, jeśli go używasz),
   - **adres serwera logowania** (`https://...`),
   - **klucz serwera** (`KLUCZ_API` z serwera).
3. Otwórz K-EV na zegarku. Telefon zaloguje się przez Twój serwer.

Serwer niczego nie zapisuje na dysku. E-mail, hasło i PIN są przechowywane tylko na Twoim telefonie i trafiają na serwer wyłącznie przy logowaniu.

### Sposób C: grzecznościowy dostęp do serwera autora

Jeśli nie możesz postawić własnego serwera, mogę grzecznościowo udostępnić Ci mój serwer logowania. Załóż [zgłoszenie (issue)](../../issues) albo napisz do mnie (kontakt w [PRIVACY.pl.md](PRIVACY.pl.md)), a prześlę Ci adres serwera i klucz. Potem wypełnij ustawienia tak jak w sposobie B.

- Serwer **nie przechowuje żadnych danych wrażliwych**: e-mail, hasło i PIN przechodzą przez niego tylko na czas logowania do Kia, nie są zapisywane ani wpisywane do logów.
- Twoje dane logowania przechodzą jednak przez mój serwer (i pośrednika mojego hostingu). Korzystaj z tej opcji tylko wtedy, gdy Ci to odpowiada. W przeciwnym razie postaw własny serwer (sposób B) albo użyj Scriptable (sposób A).
- To darmowa, grzecznościowa usługa bez gwarancji dostępności. Dostęp może zostać ograniczony lub wycofany, np. gdy Kia zacznie blokować zbyt wiele logowań z jednego adresu.

## 3. Ustawienia w aplikacji Zepp (telefon)

Wszystkie ustawienia K-EV są w telefonie: **Zepp → Urządzenie → Aplikacje → K-EV → Ustawienia**.

<img src="obrazy/ustawienia.png" width="300" align="right" alt="Ustawienia K-EV w aplikacji Zepp">

Od góry:

- **Status:** zielony napis „Logged in: EV6 (package from …)” znaczy, że telefon ma ważną sesję Kia. Pod nim „Phone part started” to godzina ostatniego uruchomienia części telefonicznej K-EV. Jeśli ta godzina jest stara albo zegarek nie może się połączyć, zamknij całkowicie aplikację Zepp i otwórz ją ponownie.
- **Język:** dotyczy zegarka i tego ekranu.
- **Wklej pakiet logowania:** dla sposobu A (Scriptable). Stuknij i wklej pakiet `EV6:...`.
- **PIN Kia Connect:** 4 cyfry. Niektóre auta wymagają go do grzania i zamka. Widać tylko „zapisany”.
- **Zezwól na OTWIERANIE auta z zegarka:** domyślnie wyłączone. Włącz tylko wtedy, gdy chcesz otwierać auto z zegarka. Zamykanie działa zawsze.
- **Automatyczne logowanie:** dla sposobów B i C. Wpisz **e-mail** i **hasło** Kia Connect, **adres serwera logowania** i **klucz serwera**. Gdy brakuje e-maila albo hasła, K-EV pokazuje tu ostrzeżenie, a zegarek prosi o zalogowanie.
- **Tryb DEMO:** przykładowe dane bez auta i bez logowania. Dobry do wypróbowania aplikacji.
- **Wyloguj:** usuwa z telefonu tokeny, e-mail i hasło.
- **Dziennik logowania:** ostatnie 15 zdarzeń logowania i odświeżania z godzinami. Gdy coś nie działa, dołącz zrzut tej listy do zgłoszenia. Nie ma w niej haseł.

<br clear="right">

## 4. Obsługa na zegarku

| Co | Jak |
|---|---|
| Odświeżenie (chmura Kia) | Dotknij procentów baterii |
| Świeże dane z auta | Przeciągnij w dół od środka ekranu (do ok. 1 min) |
| Grzanie wł./wył. | Dotknij ikony klimatyzacji, potem jeszcze raz, żeby potwierdzić |
| Zamknięcie/otwarcie | Dotknij kłódki, potem jeszcze raz, żeby potwierdzić |
| Nastawy grzania | Dotknij zębatki |

<table><tr>
<td align="center"><img src="obrazy/zegarek-1.png" width="160"><br><sub>Ekran główny</sub></td>
<td align="center"><img src="obrazy/zegarek-2.png" width="160"><br><sub>Grzanie włączone</sub></td>
<td align="center"><img src="obrazy/zegarek-3.png" width="160"><br><sub>Ładowanie</sub></td>
<td align="center"><img src="obrazy/zegarek-4.png" width="160"><br><sub>Ustawienia grzania</sub></td>
<td align="center"><img src="obrazy/zegarek-5.png" width="160"><br><sub>Dodatki grzania</sub></td>
</tr></table>

## 5. Rozwiązywanie problemów

- **„Brak połączenia – uruchom ponownie Zepp” (iPhone):** to znany błąd aplikacji Zepp na iOS ([zeppos-samples #90](https://github.com/zepp-health/zeppos-samples/issues/90)). Zamknij Zepp całkowicie (przesuń go w górę w przełączniku aplikacji) i otwórz ponownie.
- **„Zaloguj ponownie (Scriptable)”:** Kia zakończyła sesję. Uruchom skrypt jeszcze raz albo skorzystaj ze sposobu B.
- **Dziennik na dole ustawień K-EV** pokazuje logowania, odświeżanie tokenów i uruchomienia części na telefonie. Przy zgłaszaniu problemu wyślij jego zrzut. Nigdy nie udostępniaj pakietu `EV6:`, hasła ani klucza serwera.

## Prywatność

K-EV nie ma własnego serwera, a autor nie zbiera żadnych danych. Dane logowania, tokeny i PIN zostają na Twoim telefonie. Aplikacja nie ma analityki ani reklam. Pełna treść: [PRIVACY.pl.md](PRIVACY.pl.md).

## Wsparcie projektu

K-EV jest darmowy. Jeśli oszczędza Ci spaceru do auta w zimny poranek i chcesz podziękować za pracę, możesz postawić mi kawę:

<a href="https://buycoffee.to/k-ev" target="_blank"><img src="https://buycoffee.to/static/img/share/share-button-primary--en.png" width="300" alt="Buy a coffee for k-ev at buycoffee.to"></a>

BLIK, karta, Apple Pay, Google Pay albo przelew – bez zakładania konta.

Dziękuję!

## Licencja

Pliki w tym repozytorium (instrukcja, skrypt logowania i serwer logowania) są udostępnione na licencji MIT. Aplikacja K-EV na zegarek jest dystrybuowana przez sklep Zepp.
