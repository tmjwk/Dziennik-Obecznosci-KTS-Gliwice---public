/* =================================================================
 * Dziennik Obecności KTS Gliwice — frontend (numer wersji: WERSJA_UI)
 * Przepływ (instrukcja właściciela, runda 17):
 *   1) użytkownik wchodzi na https://tmjwk.github.io/Dziennik-Obecznosci-
 *      KTS-Gliwice---public/ (strona hostowana na GitHub Pages),
 *   2) pierwsze co widzi: „Zaloguj się z Google" (Google Identity
 *      Services), 3) po zalogowaniu sekcja zapisu danych do arkusza
 *      (obecności jednym tapnięciem) przez API Apps Script (POST /exec).
 * Strona żyje na GitHub Pages; dane zapisuje w arkuszu Google
 * przez API Apps Script (URL /exec). Logowanie: konto Google
 * (Google Identity Services) — token weryfikuje API (aud + biała
 * lista w arkuszu). Runda 15: „na git jest strona internetowa
 * (frontend do zapisu danych w arkuszu)".
 *
 * r69 (poprawka językowa Tomka, noc 5/6.12.2026: „»Zapisuje« zamień
 *     na »Zapisuję« — zrobiłeś błąd językowy"): teksty stanu przycisków
 *     w modalach były w 3. osobie („on zapisuje"), a apka mówi o sobie
 *     w 1. — jak modal importu („Importuję…"), z którego r45 brało
 *     wzorzec. Zamiana: „Zapisuje…" → „Zapisuję…" (modal członka
 *     i modal grupy), „Usuwa…" → „Usuwam…" (usuwanie grupy). Sama
 *     litera — zero zmian logiki; asercja X5 w E2E pilnuje nowego
 *     tekstu.
 *
 * r70 (moduł raportów — zamówienie Tomka z rundy 70): „chciałbym mieć
 *     na stronie moduł raportów — obecność osób w ciągu miesiąca,
 *     np. grudzień 2026, lista nazwisk, tabela pokazująca dni, w których
 *     była obecność… dostępny tylko dla wybranych osób (dopisek admin
 *     w kolumnie rola na białej liście)". Nowy widok „Raporty":
 *  - zakładka w topbarze głównego widoku + przycisk w stopce, renderowane
 *    TYLKO gdy dajStan dokleja rola:'admin' (kosmetyka — prawdziwy zamek
 *    siedzi w akcji dajRaport po stronie serwera: bez roli BRAK_DOSTEPU
 *    + RAPORT_ODMOWA w Logu);
 *  - tabela: wiersze = osoby (aktywni + nieaktywni z obecnością w tym
 *    miesiącu — szaro), kolumny = dni miesiąca (✓ = obecność), nad nimi
 *    pasy tygodni T1/T2/… (bloki 7-dniowe miesiąca — T1 = 1–7; mockup
 *    zatwierdzony w r70), na końcu kolumna Σ (suma obecności osoby)
 *    i wiersz „Obecnych" (frekwencja dnia);
 *  - wybór miesiąca: domyślnie bieżący, przeszłe z listy serwera
 *    (Archiwum + Obecnosci); wymaga backendu v0.2.15 (MIN_WERSJA_API).
 *
 * r71 (dwie uwagi Tomka do raportu, 6.12.2026):
 *  1) „MIAŁEM NA MYŚLI TYDZIEŃ ROKU, A NIE NUMER KOLEJNY" — pasy nad
 *     dniami to NUMER TYGODNIA W ROKU wg ISO 8601 (pon–nd, tydzień 1 =
 *     ten z pierwszym czwartkiem roku; grudzień 2026 = T49…T53), nie
 *     kolejny blok 7-dniowy miesiąca (T1–T5). Pomocnicza tydzienRoku()
 *     (UTC, żeby przesunięcie zegarowe nie przekłamało wyniku); tooltip
 *     pasa mówi wprost „Tydzień 49/2026 (dni: 1, 3, 5)".
 *  2) „MOŻE W RAPORCIE WARTO UWZGLĘDNIAĆ NIE CAŁY MIESIĄC, A JEDYNIE
 *     DNI, W KTÓRYCH MAMY ZANOTOWANĄ OBECNOŚĆ?" — tak: kolumny tylko
 *     dla dni z co najmniej jedną obecnością (dni bez treningu tylko
 *     rozpychały tabelę na telefonie); puste tygodnie nie dostają pasa,
 *     a miesiąc bez ani jednej obecności pokazuje komunikat zamiast
 *     tabeli. Σ per osoba i wiersz „Obecnych" liczone jak dotąd.
 *     Backend BEZ ZMIAN (dajRaport i tak zwraca tylko niepuste dni).
 *
 * r72 (kosmetyka raportu, 6.12.2026 — prośba Tomka: „w raporcie obecności
 *     grupa nie jest obecnie konieczna — ukryj ją pls bo zajmuje wiersz"):
 *     w wierszu osoby znika podpis grupy (<small> pod nazwiskiem) —
 *     zostaje samo imię i nazwisko. Tabela robi się o połowę węższa
 *     w pionie przy długich listach. Grupa wcale nie znika z apki:
 *     dalej widoczna w Członkach, filtrach i kaflach obecności —
 *     tylko raport ją pomija. Backend bez zmian (grupa dalej jeździ
 *     w dajRaport — frontend ją po prostu nie rysuje).
 *
 * r73 (stale sumy w raporcie — zgłoszenie Tomka 7.12.2026: „wróciłem
 *     do strony raporty i zauważyłem, że sumowania nie zostały
 *     uaktualnione. Uaktualniły się dopiero po pełnym przeładowaniu
 *     strony… raport pokazuje niewłaściwe — fałszywe dane"):
 *     otworzRaporty() buforowała — pobierała z serwera tylko gdy
 *     raportu nie było w pamięci (albo wybrano inny miesiąc), więc
 *     powrót do Raportów po KASOWANIU/DODANIU obecności w widoku
 *     Obecność rysował stare sumy. Teraz KAŻDE wejście w widok
 *     pobiera świeży raport (spinner jak przy zmianie miesiąca);
 *     guard raportLaduje nie dubluje żądania, a bez argumentu
 *     odświeżany jest WYBRANY miesiąc, nie bieżący. Backend bez
 *     zmian (dajRaport liczy po stronie serwera — frontend po
 *     prostu nie trzyma już danych na starą datę).
 *
 * r74 (wydruk raportu — zamówienie Tomka 8.12.2026, po rundzie
 *     teoretycznej): „muszę przygotować wydruk tego raportu obecności".
 *     Na papierze (Ctrl+P albo przycisk „Drukuj / PDF" w topbarze
 *     raportów) zostaje TYLKO treść: tytuł „Obecność — …" i tabela
 *     (pasy tygodni, ✓, Σ, „Obecnych"); [r75: objaśnienie pod tabelą
 *     usunięte — patrz niżej] wszystko powyżej tytułu i poniżej adresu strony znika (@media
 *     print + klasa .widok-raportow na body — ustawia ją TYLKO
 *     renderujRaporty, więc Ctrl+P w innych widokach nie rusza nic).
 *     Na końcu stopka wydruku: adres strony + „Wydrukowano:
 *     dd.mm.rrrr, gg:mm" (data I godzina — wybór Tomka; odświeżana
 *     przy beforeprint, więc zawsze chwila otwarcia okna drukowania).
 *     [r75: stopka wydruku USUNIĘTA w całości — patrz r75 pkt 3.]
 *     A4 PIONOWO, czarno-biało na białym tle (jawne kolory — jasny
 *     tekst trybu nocnego zniknąłby na papierze), tabela bez
 *     przewijania poziomego i bez przyklejonej kolumny, nazwiska
 *     pełne, wiersz nigdy nie przecięty między stronami, nagłówek
 *     tygodni/dni powtarzany na każdej stronie. PDF = „Zapisz jako
 *     PDF" w oknie drukowania (prawdziwy wektorowy plik — tekst
 *     zaznaczalny; biblioteki typu html2pdf robiłyby z tabeli obraz).
 *     Backend bez zmian (v0.2.15) — czysty frontend.
 *
 * r75 (lista członków — prośba Tomka 8.12.2026: „w widoku członkowie
 *     ukryj grupę i datę dołączenia. np GR1 · dołączył: 22.11.2026"):
 *     w wierszach listy Członkowie znika linia „GR1 · dołączył: …" —
 *     zostaje samo imię i nazwisko. Zostają natomiast „ur. … (NN l.)"
 *     i znacznik NIEAKTYWNY; bez nich wiersz wcale nie dostaje linii
 *     small (czystszy). Ten sam wzór w przerysowaniu przez szukajkę
 *     (podpinzCzlonkow) — dotąd jej wersja nie pokazywała nawet „ur."
 *     (niespójność usunięta). Grupa i data dołączenia NIE znikają
 *     z apki: edycja członka (modal), filtry grup w Obecności i kafle
 *     pokazują je jak dotąd. Backend bez zmian (v0.2.15).
 *     + DWA kolejne zgłoszenia z tej samej rundy:
 *     1) „to […] jest niepotrzebne" — LEGENDA pod tabelą raportu
 *        („Tygodnie: Tn = tydzień roku nr n (ISO 8601…); ✓ = …; Σ = …;
 *        wiersz «Obecnych» = …; Osoby szare = …") USUNIĘTA w całości
 *        (również z wydruku).
 *     2) „wydruk ma ciągle dwie strony — druga strona zawierająca
 *        4 wiersze musi zostać usunięta z wydruku" — wydruk raportu
 *        ZAWSZE na JEDNEJ stronie A4: dopasujWydruk() mierzy wysokość
 *        treści wydruku i pomniejsza SKALĘ CZCIONKI tabeli, gdy się
 *        nie mieści [r78: przez zoom — patologia fragmentacji
 *        Chromiuna, szczegóły przy dopasujWydruk; skala font-size
 *        zmienia prawdziwy rozkład, więc łamanie stron widzi
 *        rzeczywiste wysokości]. Małe raporty drukują się 1:1
 *        (bez straty czytelności).
 *     3) „treści, którą nie wiadomo po co pchasz na drugą stronę,
 *        nie powinno w ogóle być na wydruku" — STOPKA WYDRUKU z r74
 *        (adres strony + „Wydrukowano: dd.mm.rrrr, gg:mm") USUNIĘTA
 *        w całości (DOM, znacznikWydruku, beforeprint, CSS): na
 *        papierze zostaje TYLKO tytuł i tabela.
 *
 * r76 (logo na wydruku — prośba Tomka 8.12.2026: „wkomponuj do
 *     wydruku logo, zgodnie z zasadami estetyki i kompozycji"):
 *     głowica wydruku (letterhead) — logo klubu z lewej (14 mm),
 *     tytuł „Obecność — …" w pionowym środku obok niego, odstęp
 *     4 mm; tytuł na papierze odrobinę większy (1.25rem), by dać
 *     proporcje głowicy DOKUMENTU. Na ekranie logo niewidoczne
 *     (widok raportów bez zmian) — ożywa tylko w @media print.
 *     Ten sam plik co na logowaniu (logo.png, ?v= z cache).
 *     Logo na papierze w kolorze (tożsamość klubu); na drukarce
 *     czarno-białej samo zejdzie do skali szarości. Sonda
 *     dopasujWydruk mierzy głowicę z logo (dodatkowe ~20 px
 *     budżetu) — wydruk wciąż gwarantowanie na JEDNEJ stronie.
 *     Backend bez zmian (v0.2.15).
 *
 * r77 (papier A4 — zgłoszenie Tomka 8.12.2026: „w przeglądarce
 *     chrome na androidzie podczas wydruku ciągle widzę ‹letter›
 *     jako domyślny format — przypominam, że musi być A4, bo
 *     jestem w Europie a nie w USA"):
 *     1) @page A4 przeniesiona na POZIOM BAZOWY arkusza
 *        (index.html) — zagnieżdżenie w @media print jest
 *        poprawne wg specyfikacji, ale androidowa ścieżka druku
 *        (print framework, atrybuty zadania „Zapisz jako PDF")
 *        czyta reguły strony z bazy: tam A4 trafia do atrybutów
 *        zadania i podpowiada się w oknie drukowania;
 *     2) toast-przypomnienie „papier A4" przy przycisku Drukuj
 *        (toastFormatA4; czysto ekranowy — w @media print
 *        .toast-info = display:none, nigdy nie trafi na papier),
 *        bo domyślny nośnik FIZYCZNEJ drukarki to ustawienie
 *        drukarki/sterownika, którego strona nie przestawi;
 *     3) awaryjnie: budżet wydruku 950 px < ~980 px treści Letter
 *        (279,4 mm − 2×10 mm) — nawet gdyby systemowy „letter"
 *        się przemknął, wydruk NIE rozjedzie się na dwie strony.
 *     Backend bez zmian (v0.2.15).
 *
 * r78 (wydruk + Raporty — cztery zgłoszenia Tomka 8.12.2026):
 *  1) „w wydruku: «8.12.2026, 22:55 Dziennik Obecności — KTS
 *     Gliwice» na formatowane do lewej strony «Dziennik Obecności
 *     — KTS Gliwice», timestamp — formatowany do prawej strony"
 *     — linia meta wydruku NAD głowicą: nazwa aplikacji DO LEWEJ
 *     krawędzi, znacznik czasu wydruku DO PRAWEJ (wypełniany
 *     w dopasujWydruk tuż przed drukiem; format „8.12.2026, 22:55").
 *     WAŻNE (patologia fragmentacji Chromiuna, szczegóły w komentarzu
 *     @media print w index.html): linia MUSI być POZA PRZEPŁYWEM
 *     (position:absolute nad głowicą) — KAŻDA forma w przepływie
 *     (osobny blok, flex, caption, pierwszy wiersz thead, wspólny
 *     wrapper) strącała ostatni wiersz tabeli na stronę 2
 *     NIEMONOTONICZNIE (mimo ~100 px zapasu, nawet przy zoomie
 *     0.85!). Pudełko absolutne nie uczestniczy w fragmentacji:
 *     przepływ zostaje [głowica][tabela] jak w r76 i wydruk stabilnie
 *     na JEDNEJ stronie (zweryfikowane ×3 na świeżej przeglądarce).
 *     Przy okazji „logo proszę pomniejszyć h-50% obecnej h, x-50%
 *     obecnego x" — logo wydruku 14 mm → 7 mm (wysokość
 *     i szerokość; plik bez zmian, 512×512).
 *  2) „gdy w raportach kliknę w drukuj/pdf nie ma łatwej drogi
 *     powrotu — istnieje anuluj, ale to może być nieintuicyjne":
 *     (a) przycisk powrotu mówi wprost „← Obecność" (Raporty
 *     i Członkowie), (b) po zamknięciu okna drukowania (afterprint
 *     — druk LUB „Anuluj", oba bezpieczne, nic się nie gubi) toast
 *     „Jesteś z powrotem w aplikacji…" wskazuje drogę powrotu.
 *     Systemowy gest/strzałka wstecz działa jak dotąd — tego
 *     okna strona nie zmieni.
 *  3) „w widoku raporty przycisk wyboru miesiąc/rok trzeba
 *     posortować odwrotnie niż jest" — miesiące w selektorze
 *     OD NAJNOWSZEGO u góry (backend daje rosnąco, stąd
 *     .slice().reverse() w renderujRaporty).
 *  4) „przycisk drukuj/pdf nie może być aktywny dopóki dane nie
 *     zostaną załadowane, bo jego kliknięcie przed załadowaniem
 *     powoduje otwarcie okna wydruku, które nigdy nie pobierze
 *     danych, bo nie wie z jakiego okresu" — przycisk NIEAKTYWNY
 *     podczas ładowania / błędu / braku danych (atrybut disabled
 *     w renderujRaporty + drugi guard w obsłudze kliknięcia).
 * r87 (decyzja Tomka: „wyłącz ten przycisk" — wystarczy, że przycisk nie
 *     jest aktywny, BEZ zmieniania reszty kodu): pole #data DISABLED —
 *     tap/klik nie otwiera kalendarza, daty nie da się wybrać ręcznie
 *     (rejestracja tylko na dziś; jedyna droga na dzień ≠ dziś to
 *     naturalna północ, r43). Listener #data i S.dataRecznie zostają
 *     (martwe z UI). Przepisane tylko trzy teksty, które kłamałyby
 *     (tooltip pastylki, toastPolnoc, banerDnia). Czysty frontend.
 *
 * r85 (kafelek szczuplejszy — uwaga Tomka: „z góry i z dołu obciąć
 *     część pikseli, (…) na ekranie zmieści się więcej kafelków"):
 *     padding pionowy kafla 8→4px, min-height 56→46px (z ramką
 *     = 48px = minimum dotykowe Material); ~8-10px mniej na rząd.
 *     Czysty CSS w index.html, logika bez zmian. Wydruk bez zmian.
 *     Backend bez zmian (v0.2.15).
 *
 * r84 (miększe granice NA EKRANIE — uwaga Tomka: „te pionowe linie
 *     podziału są chyba trochę za mocne"): wartość --raport-granica
 *     o stopień cichsza w obu motywach (dzień #64748B→#94A3B8,
 *     noc #9AABC4→#7E8EA7), szerokość 2px bez zmian — na podświetlanym
 *     ekranie „papierowy" kontrast był za ciężki. Wydruk BEZ ZMIAN
 *     (sztywne #666 z !important w @media print). Czysty CSS.
 *     Backend bez zmian (v0.2.15).
 *
 * r83 (zebra i granice NA EKRANIE — W1 z koncepcji r83, decyzja
 *     Tomka: „w1 wygląda jak trzeba"): te same elementy co na
 *     wydruku (zebra wierszy + sticky Osoba, granice tygodni,
 *     przed Σ, nad „Obecnych") w kolorach motywu przez zmienne
 *     --raport-zebra/--raport-granica (dzień #F1F4F8/#64748B,
 *     noc #22304F/#9AABC4). Czysty CSS w index.html — klasy
 *     .pocz-tydz/.przed-suma już siedziały w DOM od r80/r81
 *     (render wspólny dla ekranu i wydruku), app.js bez zmian
 *     logiki. Wydruk BEZ ZMIAN (reguły print z !important).
 *     Backend bez zmian (v0.2.15).
 *
 * r82 (poziome domknięcie ramy wydruku — zgłoszenie Tomka: „tak samo
 *     nad «Obecnych» brakuje pogrubienia"): nad wierszem stopki
 *     „Obecnych" linia 1,5pt #666 (reguła czysto CSS na tfoot tr
 *     w index.html — tfoot ma jeden wiersz, klasa z app.js zbędna).
 *     Ekran i backend bez zmian.
 *
 * r81 (dokończenie ramy wydruku — zgłoszenie Tomka: „przed kolumną
 *     sum (ostatnią) brakuje pogrubienia linii pionowej"): klasa
 *     .przed-suma na ostatnim pokazanym dniu (pas w thead, nagłówek
 *     dnia, td wierszy i stopki) — po prawej stronie bloku dni
 *     powstaje pogrubiona linia #666 domykająca ramę, symetryczna
 *     do granic tygodni z lewej. Ekran i backend bez zmian.
 *
 * r80 (naprzemienne kolory WYDRUKU — decyzja Tomka po koncepcyjnym
 *     PDF-zie z 4 wariantami: „skłaniam się do wersji W1"): W1 = zebra
 *     WIERSZY (co drugi wiersz osób #f3f3f3 — tło prowadzi oko
 *     w poziomie przez 31 kolumn) + GRANICE TYGODNI (pion #666
 *     na pierwszym dniu każdego pasa — pion czytają nagłówki T…,
 *     pas co 7 dni, nie dzień: dzienne pasy migotałyby). Klasę
 *     .pocz-tydz przydziela raportTabela (początki tygodni wypadają
 *     w różnych miesiącach na różnych dniach); kolory i zebry
 *     żyją w @media print (index.html) z print-color-adjust: exact
 *     — bez tego Chrome w ogóle nie drukuje tła. Ekran bez zmian.
 *     Backend bez zmian (v0.2.15).
 *
 * r79 (linia meta USUNIĘTA z wydruku — zgłoszenie Tomka 9.12.2026:
 *     „nie ma sensu, aby były dwie linie o praktycznie identycznej
 *     treści — jedną trzeba usunąć"): linia z r78 (nazwa aplikacji
 *     lewo + znacznik czasu prawo, pierwsza linia papieru) dublowała
 *     SYSTEMOWĄ linię okna drukowania — Chrome sam drukuje u góry
 *     kartki datę + tytuł strony i tego nie da się zdjąć ani
 *     przeformatować ze strony. Usunięta z DOM (oba returny
 *     raportTabela), z pomiaru sondy (dopasujWydruk) i z CSS
 *     (index.html); nazwa aplikacji i czas wydruku zostają
 *     w nagłówku systemowym drukarki/przeglądarki. Reszta r78
 *     bez zmian. Backend bez zmian (v0.2.15).
 *
 * r65 (pięć zagadnień Tomka, 5.12.2026 — trzy zmiany + dwie teorie):
 *  1) WIDOCZNOŚĆ „Edytuj"/„Deaktywuj" (Członkowie, wiersze listy):
 *     zgłoszenie „naprawiłeś widoczność pola obecność, ale nie
 *     edytuj i deaktywuj — zapomniałeś?". Przyczyna jak przy
 *     liczniku r62: przyciski .akcje mają background:var(--tlo)
 *     bez color → w nocy kolor tekstu brał się z UA (prawie czarny)
 *     na ciemnym tle #0F1626 ≈ 1:1 — niewidoczne. Fix (index.html):
 *     color:var(--tekst) (nocą #E9EEF7 = 15.5:1).
 *  2) PRZYCISK „Obecność" W TOPBARZE CZŁONKÓW: „przenieś z lewej
 *     strony na prawą — tam gdzie są pozostałe przyciski". Był
 *     PIERWSZY (przed licznikiem, r46), teraz jest OSTATNI —
 *     w rzędzie z Importem i Dodaj.
 *  3) TEORIA — okno 300 wierszy dedupu zapisu (backend v0.2.7/A4):
 *     bez zmian, patrz WORKLOG r65 — jedno getValues(300×2) w
 *     operacji ~17 wywołań API / ~2 s; 300 → 120 nie usuwa żadnego
 *     wywołania (oszczędność ~ms), a dubel i tak jest nieszkodliwy
 *     (stan dnia = zbiór ID; usuwanie czyści wszystkie duplikaty).
 *  4) TEORIA — ZASADY ARCHIWIZACJI: mechanizm istnieje od r7
 *     (miesiące zamknięte → zakładka „Archiwum", wyzwalacz ~3:00,
 *     opt-in z menu), zasady spisane dopiero teraz — patrz
 *     ARCHIWIZACJA-ZASADY.md (propozycja do zatwierdzenia).
 *  5) LOG OBECNOŚCI (backend v0.2.13, r65/L1): zapis obecności
 *     NIE dopisuje już OBECNOSC_DODANA (wiersz w „Obecnosci" JEST
 *     zapisem zdarzenia); usuwanie zostaje (OBECNOSC_USUNIETA —
 *     jedyny ślad po skasowanym wierszu). Wymaga wdrożenia
 *     backendu v0.2.11 przez właściciela; strona działa bez
 *     zmian protokołu. (Numer v0.2.11 pominięty w historii — patrz
 *     nagłówek backendu; następca v0.2.12 to v0.2.13.)
 *
 * r64 (zgłoszenie Tomka, 5.12.2026: „logo jest obcięte, a winno być
 *    ładnie wycentrowane. pamiętasz continuity?") — racja, ciągłość
 *    dziennika prowadzę uczciwie (r64, ZAPIS §65):
 *  1) PRZYCZYNA (moja, nie pliku): SVG ma width/height=„150mm"
 *     (≈567 px w HTML), a renderowałem go w divie 512 px — render
 *     sam obcinał ~14,6/150 j.u. z prawej i dołu. Herb zajmuje
 *     10,4..139,9 × 8,8..138,1 j.u., więc krawędź tarczy leciała
 *     w przycięcie („obcięte") i znak był ściągnięty w prawy-dół
 *     („nie wycentrowane"). Poza viewBoxem siedzi jeszcze osadzone
 *     ZDJĘCIE starego logo klubu (x ≈ -295..-108 j.u.) — nie bierze
 *     udziału w renderze; pierwsza próba r64 wzięła je błędnie za
 *     część znaku (render „pełnej grafiki" = zdjęcie + herb).
 *  2) NAPRAWA: render z width/height w PIKSELACH (bez mm), viewBox
 *     przeliczony na herbu + 10% marginesu, WYCENTROWANY na
 *     kwadracie: 512×512, marginesy px 23/23/23/23 (idealna
 *     symetria), PNG-8 tRNS 26,0 KB, wierność na tle nocnym
 *     max diff 2/255. Kompletność potwierdzona niezależnie (VLM:
 *     pełna tarcza — żółty ring, połowy czerwona/granatowa,
 *     „GLIWICE" u góry, „KLUB TENISA STOŁOWEGO" po łuku u dołu,
 *     orzeł, wieża, rakiety z piłeczkami).
 *  3) Kontynuacja ciągłości: WORKLOG r64, CHANGELOG v0.7.5,
 *     ZAPIS §65; E2E + zrzut z asercją centrowania.
 *
 * r63 (prośby Tomka, 5.12.2026, dwa punkty):
 *  1) tytuł modala edycji: „Edytuj członka" → „Edycja danych
 *     osobowych" (dotyczy obu wejść: długie przytrzymanie kafla
 *     i Członkowie → Edytuj — ten sam modal, ten sam nagłówek);
 *  2) LOGO MA PRZEZROCZYSTOŚĆ — Tomek sprawdził oryginał w GIMP-ie.
 *     Błąd r62: element-screenshot Playwrighta domyślnie WYPŁASZCZA
 *     render na białe tło (omit_background=False), więc analiza
 *     „znik pokrycia = brak alfy" była artefaktem narzędzia, nie
 *     właściwością pliku. Prawda: 29,4% pikseli = przezroczyste
 *     narożniki (herb czerwono-granatowy z białym, bez tła).
 *     Ponowny render (omit_background=True) → PNG-8 paleta+tRNS,
 *     27,5 KB, wierność na ciemnym tle max diff 30/255 (niewidoczne
 *     przy 96-104 px); biała plakietka z CSS zdjęta — herb leży
 *     bezpośrednio na tle ekranu, w dzień i w nocy.
 *
 * r62 (prośba Tomka, 4.12.2026, pięć punktów):
 *  1) modal edycji z DŁUGIEGO PRZYTRZYMANIA = SZYBKA EDYCJA — pole Grupa
 *     UKRYTE (jak przy dodawaniu r51; select zostaje w DOM z obecną
 *     grupą, więc zapis NIE zmienia grupy i backend pracuje bez zmian);
 *     przenosiny między grupami jak dotąd w widoku Członkowie → Edytuj;
 *  2) NOWE LOGO KLUBOWE na ekranie logowania (plik logo.png — pełny
 *     barwny znak z materiałów klubowych, 512×512, paleta, 36 KB);
 *     piłeczka r38 (PILKA_SVG) zdjęta z logowania — czeka na nowe
 *     miejsce (prośba Tomka: „piłeczkę wykorzystamy gdzie indziej");
 *  3) ekran logowania odchudzony: „KTS Gliwice — zapis obecności…
 *     Zaloguj się kontem Google…" → samo „Zaloguj się" (h1 i logo
 *     zostają — mówią, co to za apka i czyj klub);
 *  4) LICZNIK OBECNYCH w nocy: tekst #0B1120 (--granat) na pill
 *     #2B3A57 (--linia) = ~1.5:1 — nieczytelny (zgłoszenie Tomka ze
 *     screena i z live). Nocny nadpis: tekst --tekst #E9EEF7
 *     (~8:1 z pill) — dźwignięty jak cały ciemny motyw r57/r60.
 *
 * r61 (prośba Tomka, 3.12.2026):
 *  1) DŁUGIE PRZYTRZYMANIE KAFLA → EDYCJA DANYCH: „czy to możliwe, aby
 *     długie przytrzymanie kafelka powodowało otwarcie okna edycji jego
 *     danych? na wszystkich urządzeniach i systemach". Przytrzymanie
 *     ≥500 ms (bez ruszania >10 px) otwiera modal edycji TEGO zawodnika
 *     (dotyk: Android/iOS, mysz: desktop, rysik — pointerdown; fallback
 *     mousedown+touchstart na Androidach bez PointerEvent). Krótki tap
 *     = obecność jak dotąd; klik z puszczenia po długim przytrzymaniu
 *     zjada przelknijKlik (obecność się nie odhacza); przewijanie listy
 *     (ruch>10 px) i puszczenie przed progiem anuluje; contextmenu na
 *     kaflach zablokowane, iOS callout w CSS; podpowiedź w title kafla.
 *
 * r60 (prośba Tomka, 2.12.2026):
 *  1) CIEMNY JAKO DOMYŚLNY: „ustaw dark mode jako domyślny". Dotąd
 *     pierwsza wizyta pytała system (prefers-color-scheme) — teraz brak
 *     zapisanego wyboru = NOC, system NIE jest konsultowany. Kto raz
 *     przełączył na dzień, zostaje przy dniu (localStorage „trybNocny",
 *     jak dotąd). Logika lustrzana w skrypcie inline <head> (index.html).
 *
 * r59 (prośby Tomka, 2.12.2026):
 *  1) FORMAT DATY W ARKUSZU: „w zakładce Obecności jest kolumna Data, ale
 *     zapisywany format to timestamp »12/2/2026 12:00:00« — do zaznaczania
 *     obecności wystarczy zapisać datę". Wartość była prawidłowa od r44/F1
 *     (prawdziwa data z kotwicą godz. 12:00) — psuło się WYŚWIETLANIE:
 *     appendRow NIE DZIEDZICZY formatu kolumny ustawionego migracją r44,
 *     więc świeże wiersze dostawały format domyślny arkusza. Naprawa po
 *     stronie SERWERA (v0.2.12: jawny format na świeżych wierszach +
 *     pieczęć migracji _V2 przeformatsuje raz istniejące komórki) —
 *     protokół API i strona bez zmian.
 *  2) TRYB NOCNY/DZIENNY (projekt r57, WERSJA PIERWOTNA sprzed audytu
 *     kolorów r58, którego właściciel nie zaakceptował — wdrożona bez
 *     zmian): zbiór zmiennych CSS pod html[data-temat="noc"] (index.html);
 *     topbar podąża za --akcent, więc nocą staje się #2E6FD8 (rozjaśniony
 *     klubowy — dokładnie tak renderował mockup r57; biel na nim 4.8:1).
 *     Przełącznik w stopce obok dźwięku (wzorzec r44: kwadratowy,
 *     ikona = stan bieżący — ☀ dzień / 🌙 noc, Ionicons v7 jak zestaw r55);
 *     na wąskich ekranach (≤389 px) stopka układa się w siatkę 2×2 (4
 *     przyciski mieszczą się w jednym wierszu dopiero od ~367 px).
 *     Pierwsza wizyta = motyw systemu (prefers-color-scheme; od r60 —
 *     domyślnie noc, patrz wyżej), ręczne
 *     przełączenie zapamiętywane (localStorage „trybNocny", jak dźwięk
 *     r44). Zmiana bez przeładowania — atrybut na <html>; pasek
 *     przeglądarki (meta theme-color) ciemnieje razem ze stroną; skrypt
 *     inline w <head> (index.html) ustawia motyw PRZED pierwszym
 *     malowaniem, żeby ciemny motyw nie mignął białym tłem.
 *
 * r53 (prośba Tomka po zrzucie ekranu: „wykryta przez Ciebie ikonka musi
 *  zostać ukryta / skasowana we wszystkich wersjach — tj. stacjonarna
 *  i mobilna (Android/iPhone), nie chcę tej ikonki, bo zajmuje miejsce"):
 *  na zrzucie wciąż widoczna systemowa ikonka kalendarza WEWNĄTRZ pola
 *  daty — reguła ::-webkit-calendar-picker-indicator z r52 działa tylko
 *  w Chromium/Safari (Firefox nie zna tego pseudo-elementu), więc
 *  zmiana na rozwiązanie NIEZALEŻNE od przeglądarki: widoczna data to
 *  NASZ tekst (.data-tekst, DD.MM.YYYY), a prawdziwe pole #data to
 *  niewidzialna nakładka (position:absolute; opacity:0) na całej
 *  pastylce — ikonka systemowa rysuje się wewnątrz niewidzialnego
 *  pola, więc jej nie widać NIGDZIE (desktop/Android/iPhone, każda
 *  przeglądarka), a tap w pastylkę nadal otwiera kalendarz; pastylka
 *  zwęża się do szerokości tekstu (ikonka nie zabiera miejsca).
 *
 * r52 (prośba Tomka): „w menu głównym jest data poprzedzona ikonką
 *  kalendarza — usuń ikonkę kalendarza na początku i na końcu".
 *  1) emoji 📅 PRZED polem daty usunięte z markupu topbara (razem
 *  z regułą CSS .ikona-data); 2) systemowa ikonka kalendarza
 *  WEWNĄTRZ pola date ukryta (::-webkit-calendar-picker-indicator
 *  display:none) — działa w Chromium/Safari/Edge, czyli na telefonach
 *  trenerów; tap w pole nadal otwiera kalendarz. Pole „Data urodzenia"
 *  w modalu członka zachowuje wskaźnik (tam ułatwia wybór daty).
 *  Część (b) prośby odłożona na później („później. ok?").
 *
 * r51 (prośba Tomka): „w przycisku dodawania nowego członka /
 *  uczestnika ukryj pole grupa" — w modalu DODAWANIA pole Grupa
 *  jest niewidoczne (display:none), nowy członek trafia do pierwszej
 *  grupy z listy; w modalu EDYCJI pole zostaje (przenosiny między
 *  grupami). Kontekst: r50 (v0.6.9/v0.2.11: statyczna data, etykiety
 *  w topbarze, import usunięty) właściciel uznał za skrajnie nieudane
 *  i przywrócił v0.6.8/v0.2.10 — ta wersja = v0.6.8 + tylko ta jedna
 *  zmiana; pole daty, topbar i import wróciły do stanu z v0.6.8.
 *
 * r48 (zgłoszenie Tomka po v0.6.6: „dźwięk ciągle jest zbyt cichy.
 * nie wiem czy podczas kasowania obecności słychać trzy tapy?"):
 * dźwięki przeprojektowane od zera (parametry r44/r46 nie wystarczały):
 *  - TRIANGLE zamiast sine (harmoniczne = wyraźnie głośniej), częstotliwości
 *    523–1100 Hz (głośnik telefonu nie odtwarza poniżej ~500 Hz — usuwanie
 *    opadało dotąd do 264 Hz = niesłyszalne), szczyt gain 0.7/0.55;
 *  - CYKL KASOWANIA słychać w całości: 1/3 pojedynczy tik 660 Hz,
 *    2/3 PODWÓJNY tik (drugi puls po 130 ms na zegarze audio — „jeszcze
 *    jeden tap do usunięcia"), 3/3 opadający tik 784→523 Hz. Tapy
 *    licznika są teraz RÓŻNE, nie „najcichsze" (r44 celowo je wyciszało).
 *
 * r47 (prośba Tomka: „ukryj to »Ustawienia strony (dla właściciela)«
 * chwilowo. jest niepotrzebne typowemu użytkownikowi"): przycisk na
 * ekranie logowania otwiera kartę, w której WŁAŚCICIEL wkleja adres
 * API i Client ID — narzędzie do podłączenia strony (bootstrap), a
 * nie dla trenerów. Trenerzy konfigurują się z linku właściciela
 * …/#api=…&klucz=… (parsowany niezależnie od przycisku). Przycisk
 * chwilowo nie renderuje się w ogóle (USTAWIENIA_WLASNICIELA =
 * false przy WERSJA_UI); podpowiedź na ekranie logowania nie wskazuje
 * na niego. Funkcja pokazKonfiguracje() zostaje — przywrócenie
 * przycisku to jedno słowo true i publikacja.
 *
 * r46 (zgłoszenia Tomka po v0.6.5: „na telefonie dźwięk ciągle nie zawsze
 * renderuje się przy każdym tapnięciu i jest zbyt cichy"; „zamiast obecnej
 * stopki (to miejsce gdzie jest wersja, przycisk wyloguj, etc) przenieś
 * te rzeczy po prostu na koniec strony, odzyskamy dużo miejsce"):
 *  1) DŹWIĘK — GŁOŚNIEJ i pewniej: szczyt gain 0.05 (~-26 dB — na głośniku
 *     telefonu prawie niesłyszalne) → 0.4 (zapis/usunięcie) i 0.22 (tapy
 *     licznika), ton ~90 ms. Druga przyczyna „nie zawsze": stan iOS
 *     „interrupted" (system przejął audio — telefon, melodii, asystent)
 *     = kontekst MARTWY, którego resume() NIE obudzi; teraz w geście
 *     tapnięcia budowany jest NOWY kontekst (audioZywy). touchstart
 *     dokładony do zdarzeń odblokowujących.
 *  2) STOPKA NA KOŃCU STRONY: wersja + Wyloguj + tryby + 🔊/🔇 płyną
 *     w normalnym biegu strony POD listą (do v0.6.5 były przyklejone
 *     do dolnej krawędzi i zjadały ~120 px miejsca na kaflach).
 *     Skutek nawigacyjny obsłużony: „👥 Członkowie" WRACA do topbara
 *     na telefonie (sama ikona ≤640 px — .lbl-tb chowa etykiety), a
 *     widok Członkowie dostaje „📋 Obecność" w topbarze (powrót bez
 *     scrollowania do końca listy). Toast północy i dymek błędu mają
 *     stały odstęp od dolnej krawędzi (nie liczą już wysokości stopki).
 *
 * r45 (zgłoszenia Tomka: „dźwięk nie zawsze jest aktywowany tapnięciem
 * na telefonie (pamiętaj Android/iPhone)", „dialog dodawania użytkownika
 * nie pokazuje stanu zapisuje, jest martwy przez co użytkownik nie wie,
 * co się dzieje", „ukryj wybór grup w oknie głównym — domyślnie
 * ustawienie na wszystkich"):
 *  1) DŹWIĘK NA TELEFONACH: przeglądarki mobilne startują kontekst audio
 *     WSTRZYMYWANYM, a resume() wraca ASYNCHRONICZNIE — w v0.6.4 ton był
 *     planowany natychmiast po resume(), czyli na wstrzymanym zegarze →
 *     „nie zawsze". Teraz: (a) audio odblokowuje PIERWSZY gest na stronie
 *     (pointerdown/touchend/click — wystarczy klik „Zaloguj się"): resume
 *     + cichy 1-próbkowy bufor (kanoniczny trik iOS); (b) ton planujemy
 *     DOPIERO PO wznowieniu (resume().then(graj)); (c) obsługa telefonu
 *     wstrzymującego DZIAŁAJĄCY kontekst (blokada ekranu) — ta sama
 *     ścieżka. Uwaga sprzętowa: iPhone z przełącznikiem dzwonka
 *     w pozycji cichej nie zagra — tego kod nie obejdzie.
 *  2) STAN „ZAPISUJĘ…" W MODALACH (wzorzec importu): dodawanie/edycja
 *     członka i grup dostaje zablokowany przycisk „Zapisuję…" (grupy:
 *     też „Usuwam…"; r69: formy 1. os. — poprawka językowa Tomka).
 *     To JEDNOCZEŚNIE jasny sygnał, że zapis leci, ochrona
 *     przed drugim kliknięciem w trakcie wysyłki (dotąd: dwa kliknięcia
 *     = DWA zawodnicy) i — przy błędzie — formularz ZOSTAJE z danymi
 *     (dotąd znikał i wpisywane dane przepadały). Import: przy błędzie
 *     lista zostaje (to samo).
 *  3) WYBÓR GRUP SCHOWANY: w widoku głównym nie ma paska grup — lista
 *     pokazuje WSZYSTKICH (domyślnie S.grupa='*'). Wybór grupy mieszka
 *     w szufladzie lupy (🔍): pole szukaj + grupy + ＋ (dodawanie).
 *     Gdy grupa JEST wybrana, pod topbarem widać wąski pasek aktywnego
 *     filtra (grupa + „✕ Wszyscy") — trener wie, czemu lista jest krótka.
 *     Tap w aktywną grupę = jej edycja (jak dotąd).
 *
 * r44 (prośby Tomka: „wszystkie daty w apce i w arkuszu muszą być
 * w tym samym formacie, tj. dd.mm.rrrr", „dodaj jakiś delikatny
 * dźwięk potwierdzający tap"):
 *  1) FORMAT DAT: wszystkie daty PISANE PRZEZ apkę = dd.mm.rrrr
 *     (formatujDate): baner północy, toast północy, „dołączył"/„ur."
 *     w członkach. Pole daty 📅 rysuje PRZEGLĄDARKA wg języka
 *     urządzenia (polski = dd.mm.rrrr) — tego nie da się narzucić,
 *     dlatego wybraliśmy KROPKI (nie ukośniki): wtedy pole, apka
 *     i arkusz (backend v0.2.10 ustawia formaty kolumn) wyglądają
 *     JEDNAKO. Kropka → ukośnik = zmiana jednego łańcucha.
 *  2) DŹWIĘK TAPNIĘCIA (Web Audio, syntetyczny — zero plików):
 *     delikatny „tik" przy każdym tapnięciu kafla: wyższy przy
 *     zapisie, niższy przy 3-tapowym usuwaniu, najcichszy przy
 *     taponach licznika 1/3 i 2/3. Przełącznik 🔊/🔇 w stopce (obok trybów)
 *     (pamięta wybór w localStorage, domyślnie włączony). Kontekst
 *     audio tworzymy w reakcji na tapnięcie (wymóg przeglądarek
 *     mobilnych); brak AudioContext = cisza, nigdy błąd.
 *
 * r25 („wdrożyłem, a przycisk dalej nie dodaje grupy"): serwer dalej
 *    odpowiadał v0.2.3 — nowe wdrożenie nie weszło, a frontend v0.2.4 wołał
 *    akcje grup, których stary backend nie zna. Błąd rysował się POD
 *    otwartym modalem → użytkownik widział „nic się nie dzieje". Stąd:
 *  - MIN_WERSJA_API + banerWersji(): widoczny od razu po zalogowaniu
 *    komunikat, gdy serwer jest starszy niż wymaga strona;
 *  - bladModalny(): błędy akcji z modali (grupy/członek/import) jako
 *    alert() — przebija się przez modal, dymek na liście nie;
 *  - stopka pokazuje obie wersje: „strona vX · serwer vY".
 *
 * r27 („grupa dodaje się dopiero po przelogowaniu"): dajStan tuż po
 * zapisie potrafi wrócić ze stanem sprzed zmiany — Google Sheets nie
 * gwarantuje spójności odczytu między kolejnymi wykonaniami Apps
 * Script. Stąd scalZmiane()/odswiezStan(proby, potwierdz): mutacja
 * jest NATYCHMIAST scalana lokalnie (optymistycznie), a dajStan
 * potwierdza ją z arkuszem (do 3 prób, po czym serwer wygrywa).
 * + layout: topbar Obecności w JEDNYM wierszu (Data, szukaj, sortowanie
 *   razem z tytułem; na telefonie zawija się do dwóch linii).
 *
 * r28 („ciągle muszę się logować — nawet po przeładowaniu strony"):
 * 1) SESJA ZAPAMIĘTANA: token GIS trzymamy w localStorage — F5/ponowne
 *    otwarcie strony wchodzi od razu do dziennika („Wracam do
 *    dziennika…"), bez klikania Google. Wygaśnięcie tokenu (~1 h) =
 *    BLAD_TOKENA → sprzątamy sesję i wracamy do ekranu logowania.
 *    „Wyloguj" (nowy link w stopce) czyści sesję na pewno.
 * 2) DOCIELOWE ODŚWIEŻANIE (zgodnie z ustaleniem): backend v0.2.6+
 *    dokleja do każdej odpowiedzi mutacji pełny „stan" z tego samego
 *    wykonania (spójny z zapisem) → przyjmijStan() bierze go bez
 *    dajStan ani retry. Dopóki serwer jest starszy, działa fallback
 *    z rundy 27 (merge lokalny + potwierdzany retry).
 *
 * r29 („zmienialiśmy layout, ale tylko desktop — teraz mobile"): telefon
 * ma inny priorytet niż desktop. Rządek topbara: „Obecność 3/4" (licznik
 * bez słowa „obecnych" — tytuł już mówi), 📅 23.11 (kompakt; klikiem
 * natywny picker), 🔍 (lupa rozwija pole szukaj w drugim wierszu), i
 * sortowanie (przełącznik A→Z imię/nazwisko). „👥 Członkowie" ZNIKA z
 * topbara — przejmuje je stały pasek na dole ekranu (istniejący od r6),
 * pod listą, zawsze pod kciukiem. Desktop BEZ zmian (r27).
 *
 * r30 („po kliknięciu przycisku uczestnika długo czekam na „Obecny""):
 * DWIE zmiany, ustalone z właścicielem:
 * 1) KOLEJKA FIFO obecności (całość ustaleń B z rundy 30): mutacje
 *    obecności lecą PO JEDNEJ (jedna w locie), w kolejności tapnięć.
 *    Koniec z równoległymi żądaniami, które serwer i tak serializuje
 *    LockService'm (10 s waitLock potrafił wybuchnąć przy serii
 *    szybkich tapnięć), a odpowiedzi mogły wrócić w złej kolejności
 *    i nadpisać stan starszą odpowiedzią. Koalescing per zawodnik:
 *    tapnięcie w trakcie oczekiwania nadpisuje intencję (zapis→usun
 *    = jedno żądanie „usun" zamiast dwóch). Błąd pojedynczej operacji
 *    = revert TYLKO tego kafla + dymek „Ponów"; kolejka leci dalej.
 *    Rozliczenie per-zawodnik z w.stan odpowiedzi (obecności dnia),
 *    nie całym stanem — odpowiedź wcześniejszego tapnięcia nie cofa
 *    optymistycznych znaczeń pozostałych kafli.
 * 2) Backend v0.2.7 (ustalenia A1+A4 z rundy 30): cache tokena GIS
 *    (5 min, SHA-256 klucz, tylko sukcesy) pomija UrlFetchApp do
 *    Google przy każdym żądaniu; skan idempotentności zapisu czyta
 *    ostatnie 300 wpisów zamiast 5000. Razem ~0,3–0,7 s szybsze
 *    potwierdzenie „✓" (reszta to infrastruktura Google — nie do
 *    ruszenia bez opuszczenia Apps Scriptu, świadomie odkładamy).
 *
 * r31 („frontend czasem sam się wylogowuje w trakcie wprowadzania
 * zmian — i zmiany nie docierają"): token GIS żyje ~1 h i wygasa
 * w POŁOWIE drainowania kolejki. Do v0.2.9 odpowiedź BLAD_TOKENA
 * czysciła kolejkę i wylogowywała (S.kolejka=[] + ekran logowania)
 * — nieodesłane kliknięcia przepadały bez śladu. Naprawa:
 * 1) BLAD_TOKENA z kolejki NIE wylogowuje: wpis „w locie" wraca na
 *    czoło kolejki (backend waliduje token PRZED wykonaniem akcji,
 *    więc operacja na pewno się NIE wykonała — a zapisy są
 *    idempotentne, ponowienie jest zawsze bezpieczne), wysyłka
 *    dostaje pauzę, a nad listą (kafelki z kropkami zostają widoczne
 *    pod spodem) pojawia się nakładka „Sesja wygasła" z przyciskiem
 *    Google. Ponowne zalogowanie (One Tap = często jeden klik)
 *    zdejmuje pauzę i kolejka sama się drenuje.
 * 2) KOLEJKA PAMIĘTANA: intencje {id, akcja, data} trzymamy w
 *    localStorage (jak sesję) — F5 czy zamknięcie karty w trakcie
 *    wysyłki NIE gubi kliknięć; po powrocie i zalogowaniu kolejka
 *    wraca (optymizm naniesiony na świeży stan) i leci do arkusza.
 *    Świadome „Wyloguj" czyści kolejkę (inna osoba na urządzeniu
 *    nie drenuje cudzych intencji).
 * 3) DATA W WPIŚIE: każdy wpis kolejki pamięta datę tapnięcia —
 *    zmiana daty w trakcie drainowania nie wysyła już obecności
 *    pod złą datą (dotąd brano S.data z chwili wysyłki).
 * 4) ARKUSZ_BRAK z kolejki: pauza zamiast czyszczenia (akcja też
 *    nie zdążyła się wykonać); gdy arkusz wróci, dajStan sukcesem
 *    drenuje kolejkę. BRAK_DOSTEPU (zdjęcie z białej listy) nadal
 *    czyści — konto bez dostępu nie może mutować arkusza.
 *
 * r32 („przycisk obecności ma mieć STANY — nie da się kliknąć w trakcie
 * wysyłania"): model PESYMISTYCZNY per kafel, ustalony teoretycznie
 * z właścicielem w rundzie 32. Zasada: JEDNO TAPNIĘCIE = JEDNA pełna,
 * nieprzerywalna transakcja; kafel pokazuje wyłącznie PRAWDĘ Z ARKUSZA
 * (✓ dopiero po potwierdzeniu serwera). Do v0.3.0 kafel był
 * optymistyczny (zielony od razu po tapnięciu), a tapnięcie „w locie"
 * koalesowało — szybkie stuk-stuk-stuk potrafiło zmienić intencję
 * zapisu na usunięcie. Teraz:
 *  - NIEOBECNY (domyślny) → 1 tap → W LOCIE (blokada: przycisk
 *    nieczuły, „…", pulsowanie) → potwierdzenie arkusza → OBECNY (✓).
 *  - OBECNY → tapy 1/3 i 2/3 (licznik LOKALNY, bez rundy do serwera —
 *    serwer nie ma czego zapisywać dla licznika) → tap 3/3 → W LOCIE
 *    (blokada) → potwierdzenie → NIEOBECNY (pełny cykl wraca do stanu
 *    początkowego — ustalenie z r32).
 *  - Tap w kafel W LOCIE = IGNOROWANY (blokada logiczna w obsłudze
 *    zdarzenia, nie tylko atrybut disabled — zdarzenia przychodzą też
 *    z klawiatury czy podwójnego triggera touch+click). Kafel INNEJ
 *    osoby działa normalnie (blokada per-osoba: tapnięcie Kowalskiego
 *    nie modyfikuje danych Nowakowej).
 *  - Kolejka FIFO (r30/r31) zostaje: pauza sesji, localStorage,
 *    dedup backendu — ale jej wizualizacja to NIE zmiana koloru kafla,
 *    tylko kropka „w kolejce" (⏳). Koniec z przywrocOptymizmKolejki()
 *    i nakładaniem intencji na świeży stan (uproszczenie merge'u:
 *    obecności dnia z odpowiedzi mutacji podstawiamy wprost).
 *  - Kafel czekający w kolejce (offline) pozostaje KLIKALNY:
 *    koalescing działa dalej dla wpisów NIEWYSŁANYCH (zmiana zdania
 *    zanim wystartowała transmisja — jedno żądanie zamiast dwóch),
 *    a licznik 3-tapów resetuje się po 2 s (jak w v0.3.0).
 *  - BŁĄD (sieć/biznesowy): kafel wraca do stanu sprzed intencji,
 *    czerwony błysk na kaflu, snackbar „Ponów" nad stopką — kolejka leci
 *    dalej.
 *  - TIMEOUT ~12 s żądania: najdłuższe realne wykonanie Apps Script
 *    to kilka sekund; wiszące połączenie (TCP bez odpowiedzi) nie może
 *    blokować kafla na zawsze — żądanie domyślnie trafia do kolejki
 *    (dedup backendu sprawia, że późniejsze ponowienie jest bezpieczne).
 *    F5 podczas blokady: wpis w Locie NIE jest w kolejce → po powrocie
 *    kafel ma stan z arkusza (serwer wygrywa, duplikat niemożliwy).
 *
 * r33 („tapuję drugi przycisk — zero reakcji, dopóki pierwszy się nie
 * wyśle; nie wiem, czy tap w ogóle zarejestrowany"): logika kolejki FIFO
 * (r30) była poprawna, ale jej WIZUALIZACJA zawodziła na dwóch poziomach:
 *  1) mapa S.wisiace (kafle czekające w kolejce) aktualizowała się tylko
 *     w pętli wysyłki — a ta przy wpisie W LOCIE wychodzi wcześnie
 *     (if (S.wLocie) return), więc tapnięcie KOLEJNEJ osoby lądowało
 *     w kolejce BEZ kropki aż do rozliczenia poprzedniej operacji.
 *     Fix: zakolejkuj() syncuje mapę natychmiast → renderuj() w
 *     tapZawodnika rysuje kropkę w tym samym ticku co zdarzenie.
 *  2) kropka „…" kafla czekającego była NIEWIDOCZNA — .status dziedziczy
 *     color:transparent (bazowy krąg placeholder), a reguła
 *     .synchronizacja zmieniała tylko styl ramki. Fix (CSS): przerywana
 *     ramka i „…" w kolorze akcentu + jasne tło.
 * Transmisja nadal PO JEDNEJ (LockService na serwerze), ale każdy tap
 * ma natychmiastową reakcję: kropka = „przyjęte, czeka w kolejce",
 * pulsujący kafel = „leci właśnie", ✓ = „arkusz potwierdził".
 *
 * r34 („przy logowaniu frontend musi otwierać się w najnowszej wersji,
 * nie z cache — to aplikacja, nie strona"): przeglądarka trzyma app.js
 * nawet 10 min (Cache-Control GitHub Pages) — user mógł zalogować się
 * do STAREJ wersji. Teraz: (1) publish generuje wersja.json + dopina
 * ?v= do script tagów (zmiana URL = świeży plik, cache jest kluczowany
 * adresem), (2) apka przy starcie I każdym powrocie do niej (odlokowanie
 * telefonu, karta na wierzch) pobiera wersja.json z cache:'no-store';
 * gdy live jest nowsza — auto-przeładowanie (?aktualizacja= omija cache
 * HTML), a gdy wisi kolejka/wysyłka — baner „Zaktualizuj teraz"
 * (nie przerywamy pracy; kolejka w localStorage przetrwa). Strażnik
 * anty-pętli: max 1 auto-reload / 30 s. Błąd sieci = cisza — kontrola
 * wersji nie blokuje apki.
 * BONUS (pytanie nr 2, multi-urządzenie): ten sam powrót do apki robi
 * CICHY dajStan — obecności zaznaczone na innym urządzeniu pojawiają
 * się same (duplikatom i tak zapobiega idempotentny backend: ten sam
 * zawodnik+dzień → istnialo:true, zero nowego wiersza).
 *
 * r35 (zgłoszenia: „po serii usunięć ostatni przycisk zostaje obecny",
 * „usuwanie serii nie działa", „6 s na osobę"): naprawa merżu dnia po
 * mutacji. Backend v0.2.6–0.2.7 doklejał pełny stan, ale mapa dni jest
 * budowana z WIESZY — gdy usunięcie OPRÓŻNIŁO dzień, klucz 'RRRR-MM-DD'
 * ZNIKAŁ z odpowiedzi, a frontend mergował dzień TYLKO pod warunkiem
 * istnienia klucza → kafel ostatnio usuniętej osoby zostawał zielony
 * (objaw „ostatni przycisk obecny"; w serii usunięć PRAWIE każdy kafel
 * był „ostatni w swoim momencie"). Teraz: (a) backend v0.2.8 dokleja
 * stanDnia {data, obecnosci:[…]} z GWARANTOWANYM kluczem (pusty dzień
 * = []), (b) frontend bierze stanDnia, a przy starym serwerze robi
 * w.stan.obecnosci[data] || [] — klucz nieistniejący w odpowiedzi
 * bieżącego miesiąca = dzień pusty w arkuszu = []. Do tego backend
 * v0.2.8: 1× ensureSheets (było 2× ≈ 58 wywołań API na mutację ≈ 6 s
 * „na osobę"; teraz ~17) i okno 300 wierszy w usuwaniu (był pełny log).
 *
 * r36 (zgłoszenie właściciela: „desktop po odświeżeniu 0.4.2, telefon
 * 0.4.0 — wymuszanie aktualnej wersji NIE DZIAŁA, a to KLUCOWE"):
 * r34 okazało się niewystarczające — trzy niezależne dziury:
 *  1) CDN GitHub Pages (Fastly) IGNORUJE query-stringi w kluczu cache:
 *     wersja.json?t=<unikalny> zwracał HIT starego wpisu (pomiar r36),
 *     więc ani ?t=, ani ?aktualizacja= nie omijały CDN; do tego
 *     max-age=600 na wszystko = do 10 min starego index.html;
 *  2) telefon z v0.4.0 wrócił z bfcache — żywy kod STAREJ wersji bez
 *     mechanizmu sprawdzania (powstał w r34) i bez visibilitychange;
 *  3) baner „Zaktualizuj teraz" przy zajętej kolejce wisiał bezradnie
 *     (nikt nie klika), a karta otwarta ciągle nie sprawdzała wcale.
 * Naprawa: (a) Service Worker sw.js — nawigacje i wersja.json z
 * {cache:'no-store'} (jedyne prawdziwe obejście cache), (b) pageshow
 * z persisted=true (bfcache) — throttle resetowany, (c) interwał 60 s
 * dla karty otwartej non-stop, (d) throttle 20 s, (e) po wyprostowaniu
 * kolejki auto-reload sam (koniec wiszącego baneru). Na file:// i
 * przeglądarkach bez SW rejestracja cicho nie wchodzi — model r34
 * dalej działa (progressive enhancement).
 *
 * r37 (przegląd UI/UX pierwszego wiersza — 8 punktów właściciela,
 * „miejsce jest cenne, każdy wie, do czego służy apka"):
 *  1) tytuł „Obecność" SKASOWANY z topbara (r27 „Obecność" / r29
 *     mobile „Obecność 0/37" — słowo zabierało ~90 px);
 *  2) LICZNIK = KLIKNIĘCI (wysłane): r32 model pesymistyczny pokazywał
 *     „N/M obecnych" dopiero PO potwierdzeniu arkusza — przy serii
 *     szybkich tapów licznik zostawał w miejscu (każdy zapis w locie
 *     ~1 s, kolejne w kolejce), trener liczył na oko. Teraz licznik
 *     pokazuje PROJEKCJĘ stanu po drenażu (arkusz + w locie + kolejka
 *     — ostatnia intencja wygrywa), „obecnych" → „kliknięci"; gdy coś
 *     wisi — po rozliczeniu wraca do prawdy arkusza;
 *  3) data MNIEJSZA na wszystkich szerokościach (kompakt r29 na
 *     desktopie też; ikona 📅 tylko ≥1024 px, gdzie nie zabiera miejsca);
 *  4) pole szukaj SKASOWANE z pierwszego wiersza — wszędzie lupa 🔍
 *     rozwijająca drugi wiersz (wzorzec mobilny r29 na desktopie
 *     i tablecie; „Szukaj…" + focus po rozwinięciu);
 *  5) przełącznik „A→Z imię | A→Z nazwisko" SKASOWANY — wszędzie
 *     JEDEN przycisk „⇅ Imię"/„⇅ Nazwisko" (tap przełącza, r29 mobile);
 *  6) „👥 Członkowie" ZOSTAJE (desktop; na telefonie i tak w pasku
 *     na dole od r29);
 *  7) przycisk sortowania ZOSTAJE — patrz 5;
 *  8) lupa sortowania… czyli lupa SZUKAJ zostaje — wszędzie.
 * Jednolity topbar na desktopie/tablecie/telefonie = mniej osobnych
 * reguł CSS i mniej miejsc, gdzie układy się rozjeżdżają.
 *
 * r38 (dwa zgłoszenia właściciela):
 *  1) „NIE o odliczanie klikniętych — idzie mi o MONITOROWANIE
 *     przesyłania wpisów" (cytat: „np. dwa tapy / 0 przesłanych"):
 *     pill w topbarze przestaje liczyć LUDZI, liczy TRANSAKCJE tej
 *     sesji — „X tapy · Y przesłanych", gdzie X = intencje zebrane
 *     (każde tapnięcie kafla dodaje 1; 3-tapowe usunięcie liczy się
 *     jako JEDEN, bo to jedna intencja), Y = potwierdzone zapisy z tej
 *     sesji. Gdy coś czeka (w locie / kolejka / pauza) — pill świeci
 *     na granat (#1A2433), trener na pierwszy rzut oka widzi „jeszcze
 *     leci"; gdy wszystko rozliczone — neutralny. Liczby sesyjne (nie
 *     zależą od daty/filtra — to monitor RURKI, nie stanu dnia);
 *     reset przy odświeżeniu strony.
 *  2) PALETA 60-30-10 klubowa (system projektowy strony klubowej):
 *     60% neutralne (biel #FFFFFF, chmura #F5F7FA, mgiełka #DBE3EC,
 *     grafit #0F1B2D, granat #1A2433, stal #5A6A7E), 30% podstawowy
 *     niebieski klubowy #0057B8 (przyciemniony z #0282FF dla WCAG AA),
 *     10% akcent pomarańcz #FF6B35 — PIŁECZKA (z favicon.svg strony
 *     klubu: piłka z koroną 5 gwiazdek, KTS 40+) i wyłącznie kluczowe
 *     CTA. Funkcjonalne: obecny #16A34A (ikony na jasnych kaflach
 *     #15803D — audyt r38: 4.3:1 ≥ 3:1), błąd #DC2626, info #64748B.
 *     Kontrasty zweryfikowane skryptem r38_audit_kontrastow.py (tekst
 *     ≥4.5:1, duże ≥3:1 — pełny spis w WORKLOG r38). Zielony topbar
 *     ustąpił niebieskiemu klubowemu; kafel obecny zostaje jasny
 *     (czytelność listy > krzykliwy kolor).
 *
 * r39 (sprostowanie semantyki monitora — „sam się uczę, idzie mi o
 * to, żeby interfejs był maksymalnie czytelny"):
 *  - LEWA liczba pill-a = stan ustawiony LOKALNIE, natychmiast przy
 *    tapnięciu (+1), trzecie tapnięcie/usunięcie −1. Nie czeka na
 *    serwer — to to, co trener WIDZI na kaflach (projekcja dnia:
 *    arkusz + w locie + kolejka, ostatnia intencja wygrywa);
 *  - PRAWA liczba = potwierdzona PRAWDA ARKUSZA dnia: rusza się
 *    dopiero po ACK; po potwierdzeniu usunięcia spada do faktycznej
 *    liczby przesłanych obecności (stanDnia z odpowiedzi), nie −1;
 *  - sekwencja właściciela: tap → 1/0, ACK → 1/1, trzy tapy → 0/1,
 *    ACK → 0/0; X=Y i pusto w rurce = pełna synchronizacja;
 *  - pill liczy WSZYSTKICH zawodników dnia (nie filtr widoku) i jest
 *    silnie związany z datą (zmiana daty = inne liczby od razu).
 *    Liczniki transakcji sesyjnych r38 (tapySesja/przeslaneSesja)
 *    SKASOWANE — nie mówiły, ilu jest obecnych.
 *
 * r40 (opis kafla od właściciela: „kafel zawiera imię i nazwisko w dwóch
 * wierszach, nic poza tym — o stanie informuje jego kolor"):
 *  - Kafel = dwa wiersze tekstu. W pierwszym (pogrubionym) klucz
 *    sortowania: po imieniu „Adam" nad „Nowak", po nazwisku „Nowak" nad
 *    „Adam". Okrąg statusu, znaczki ✓/…/⟲, licznik „2/3", „!" i etykieta
 *    grupy SKASOWANE — przez to kafel jest węższy i niższy, więc w wierszu
 *    mieści się ich więcej. PATRZ kafelHtml: ten wpis ZASTĘPUJE opisy
 *    wyglądu kafla z rund r30–r38 (✓, kropki, „…") — logika tapów,
 *    kolejki i blokady bez zmian;
 *  - KOLOR = STAN: biały nieobecny → 1 tap: POMARAŃCZOWY (zapis leci
 *    albo czeka w kolejce) → odpowiedź odebrana: ZIELONY. Usuwanie
 *    analogicznie, tylko w CZERWIENI (czerwony do odpowiedzi, potem biały);
 *  - S.stan.obecnosci nadal pisze WYŁĄCZNIE odpowiedź serwera (model
 *    pesymistyczny r32 bez zmian) — zmienił się rysunek, nie dane;
 *  - odcienie dobrane skryptem r40_kolory_kafli.py: kolejne stany różnią
 *    się jasnością, tekst ≥ 6:1 na każdym wypełnieniu.
 *
 * r41 („kolejka nie rozróżnia dat" — wada zgłoszona właścicielowi po r40,
 * odtworzona w scripts/r40_repro_data_w_kolejce.py): wszystkie mapy
 * intencji dostały klucz 'id|data' — PARĘ (zawodnik, dzień), zamiast
 * samego id:
 *  - zakolejkuj: koalescing tylko w obrębie JEDNEGO dnia — tapy w dniu B
 *    nie nadpisują już czekającego wpisu dnia A (ten leci osobno);
 *  - tapZawodnika: blokada „w locie" i semantyka tapu (projekcja stanu
 *    po drenażu) liczą się z intencji TEGO DNIA; wpis innego dnia w locie
 *    nie blokuje kafla;
 *  - kafelHtml: kolor intencji (S.wisiace), licznik 3-tapów (S.tapy),
 *    obwódka „potwierdz" i błysk błędu (S.bledyKafli) — per dzień;
 *    trener może odhaczać kilka dni pod rząd, nie czekając na rozliczenie
 *    wcześniejszych wpisów;
 *  - monitor „X/Y" r39 liczył projekcję dnia już ZGODNIE z datą — bez
 *    zmian; teraz zgadza się z nim także kolor kafla.
 *
 * r42 (zgłoszenie właściciela: „dodałem jedną osobę i w interfejsie
 * pojawiły mi się obecności z poprzedniego dnia — należy zapewnić
 * spójność wyświetlanych danych wg kalendarza"): sesja vs kalendarz.
 * S.data ustawiał się RAZ (dzisiaj z pierwszego stanu) i nigdy nie
 * ruszał — apka otwarta przez noc pokazywała rano wczorajszy dzień
 * z wczorajszymi obecnościami, a dodanie osoby przerysowywało listę,
 * co ujawniało rozjazd. Naprawa:
 *  - S.dataRecznie: data wybrana ręcznie (pole #data) jest nietykalna
 *    dla auto-przeskoku — przeglądanie historii nie może „uciekać";
 *  - wrocNaDzisiejszyDzien(): powrót do apki (visibilitychange,
 *    pageshow z bfcache, interwał 60 s karty otwartej) przeskakuje
 *    na dziś, jeżeli dzień minął i nie wybrano daty ręcznie;
 *  - pole daty ZNAKUJE dzień ≠ dziś (klasa .data-inna — pomarańczowe
 *    tło + title „wróć na dziś"); do r42 wyglądało identycznie
 *    jak bieżący dzień;
 *  - monitor „X/Y" nie liczy osób z dolaczyl > S.data (spójność
 *    z listą: kafel takiej osoby nie istnieje w tamtym dniu).
 *
 * r43 (zgłoszenie właściciela z nocy 28/29.11.2026: „dodałem dziś jedno
 * nazwisko jako obecny, a po zapisie widać duchy — obecności z poprzednich
 * dni; wczorajszy wpis ma dzisiejszy timestamp; w takiej formie apka nie
 * nadaje się do użycia"). Odtworzenie na PRAWDZIWYM backendzie v0.2.8
 * (repro r43): zbudujStanDnia porównywał tylko MIESIĄC, więc po jednym
 * zapisie „stan dnia" = wszyscy obecni całego miesiąca (13 zielonych
 * z 1 tapa), a 3 tapy na ducha nic nie dawały. Arkusz był cały czas
 * poprawny — błąd siedział w odpowiedzi serwera. Naprawa po obu stronach:
 *  - backend v0.2.9 (B1 dokładny dzień, B2 pełny skan usuwania i kasowanie
 *    wszystkich duplikatów wiersza, B3 mapa ze wszystkich miesięcy —
 *    granica miesiąca);
 *  - FRONTEND sam się broni także ze starym serwerem: jeśli stanDnia
 *    zawiera kogoś, kogo nie ma w mapie dni z TEJ SAMEJ odpowiedzi
 *    (zbudujStan v0.2.8 liczy dni poprawnie), bierzemy dzień z mapy i
 *    pokazujemy baner „serwer ma błąd stanu dnia" (S.serwerZDuchami);
 *    GRANICA MIESIĄCA: v0.2.6–v0.2.8 odsyłały w mapie tylko bieżący
 *    miesiąc serwera, więc 1.12 dzień 30.11 nie ma w mapie klucza i nie
 *    ma się z czym porównać (repro_granica_miesiaca: jeden tap → 14
 *    duchów bez banera). Wtedy punktem odniesienia jest dzień PUSTY
 *    z efektem tej własnej operacji (dzienZOperacji);
 *  - „dziś" to DZIŚ URZĄDZENIA (kalendarz trenera), nie serwera: między
 *    północą a późniejszą strefą serwera apka otwierała się na wczoraj
 *    i pierwszy tap lądował pod wczorajszą datą z dzisiejszym timestampem;
 *  - PÓŁNOC pod aktywnej pracy: r42 przeskakiwało na dziś bez słowa —
 *    siatka bielała w trakcie odhaczania. Teraz: trener, który tapnął
 *    w ciągu ostatnich AKTYWNOSC_MS (30 min), ZOSTAJE na przeglądanym
 *    dniu i dostaje baner „Kalendarz: 29.11 · lista: 28.11 — zapisy
 *    trafiają na 28.11 [Przejdź na dziś]"; nieaktywny (apka od wczoraj)
 *    — przeskok jak w r42, ale z widocznym komunikatem (toastPolnoc);
 *  - tap tuż po północy (przed tickiem automatu) najpierw przerysowuje
 *    listę (pomarańczowa data + baner), dopiero leci pod DZIEŃ Z POLA;
 *  - testy kontraktowe (scripts/mock_gas_w_przegladarce.py): prawdziwy
 *    app.js + prawdziwy plik .gs w jednej stronie — dotąd frontend
 *    testowała wyłącznie ręcznie napisana imitacja API, która „z
 *    założenia" odpowiadała poprawnie, więc tej wady żaden test nie widział.
 * ================================================================= */

'use strict';

var WERSJA_UI = 'v0.7.27';

/* r55 (wybór Tomka z r54, karta 3 — Ionicons, ionicons.com, licencja
 * MIT): ikonki UI jako SVG INLINE zamiast emoji — rysują się identycznie
 * na każdym urządzeniu (iPhone/Android/komputer), skalują się bez
 * rozmycia i dziedziczą kolor przycisku (stroke="currentColor"), więc
 * pod przyszły tryb dnia/nocy wystarczy zmienić tło — ikony same
 * przystosują się kolorem. Rozmiar steruje klasa .ik (index.html).
 * Źródło: Ionicons v7, styl outline. */
var IKONY = {
  sort: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M464 208L352 96 240 208M352 113.13V416M48 304l112 112 112-112M160 398V96"/></svg>',
  szukaj: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M221.09 64a157.09 157.09 0 10157.09 157.09A157.1 157.1 0 00221.09 64z" fill="none" stroke="currentColor" stroke-miterlimit="10" stroke-width="32"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-miterlimit="10" stroke-width="32" d="M338.29 338.29L448 448"/></svg>',
  czlonkowie: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M402 168c-2.93 40.67-33.1 72-66 72s-63.12-31.32-66-72c-3-42.31 26.37-72 66-72s69 30.46 66 72z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/><path d="M336 304c-65.17 0-127.84 32.37-143.54 95.41-2.08 8.34 3.15 16.59 11.72 16.59h263.65c8.57 0 13.77-8.25 11.72-16.59C463.85 335.36 401.18 304 336 304z" fill="none" stroke="currentColor" stroke-miterlimit="10" stroke-width="32"/><path d="M200 185.94c-2.34 32.48-26.72 58.06-53 58.06s-50.7-25.57-53-58.06C91.61 152.15 115.34 128 147 128s55.39 24.77 53 57.94z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/><path d="M206 306c-18.05-8.27-37.93-11.45-59-11.45-52 0-102.1 25.85-114.65 76.2-1.65 6.66 2.53 13.25 9.37 13.25H154" fill="none" stroke="currentColor" stroke-linecap="round" stroke-miterlimit="10" stroke-width="32"/></svg>',
  /* r70: Raporty — wykres słupkowy (Ionicons v7 outline, ten sam zestaw
   * i styl co r55: currentColor, stroke-width 32) */
  raporty: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M32 32v448h448" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/><path d="M192 448v-96M256 448V320M320 448V224M384 448V160" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/></svg>',
  /* r74: Drukuj / PDF — drukarka (Ionicons v7 outline „printer", ten sam
   * zestaw i styl co r55/r70: currentColor, stroke-width 32) */
  drukuj: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M384 368h24a40 40 0 0040-40V192a40 40 0 00-40-40H104a40 40 0 00-40 40v136a40 40 0 0040 40h24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/><rect x="128" y="240" width="256" height="256" rx="48" ry="48" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="32"/><path d="M384 128V48a16 16 0 00-16-16H144a16 16 0 00-16 16v80" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/></svg>',
  obecnosc: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M336 64h32a48 48 0 0148 48v320a48 48 0 01-48 48H144a48 48 0 01-48-48V112a48 48 0 0148-48h32" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="32"/><rect x="176" y="32" width="160" height="64" rx="26.13" ry="26.13" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="32"/></svg>',
  pobierz: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M336 176h40a40 40 0 0140 40v208a40 40 0 01-40 40H136a40 40 0 01-40-40V216a40 40 0 0140-40h40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M176 272l80 80 80-80M256 48v288"/></svg>',
  dodaj: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M376 144c-3.92 52.87-44 96-88 96s-84.15-43.12-88-96c-4-55 35-96 88-96s92 42 88 96z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/><path d="M288 304c-87 0-175.3 48-191.64 138.6-2 10.92 4.21 21.4 15.65 21.4H464c11.44 0 17.62-10.48 15.65-21.4C463.3 352 375 304 288 304z" fill="none" stroke="currentColor" stroke-miterlimit="10" stroke-width="32"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M88 176v112M144 232H32"/></svg>',
  dodajGrupe: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M256 112v288M400 256H112"/></svg>',
  dzwiek: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M126 192H56a8 8 0 00-8 8v112a8 8 0 008 8h69.65a15.93 15.93 0 0110.14 3.54l91.47 74.89A8 8 0 00240 392V120a8 8 0 00-12.74-6.43l-91.47 74.89A15 15 0 01126 192zM320 320c9.74-19.38 16-40.84 16-64 0-23.48-6-44.42-16-64M368 368c19.48-33.92 32-64.06 32-112s-12-77.74-32-112M416 416c30-46 48-91.43 48-160s-18-113-48-160" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/></svg>',
  cisza: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-miterlimit="10" stroke-width="32" d="M416 432L64 80"/><path d="M224 136.92v33.8a4 4 0 001.17 2.82l24 24a4 4 0 006.83-2.82v-74.15a24.53 24.53 0 00-12.67-21.72 23.91 23.91 0 00-25.55 1.83 8.27 8.27 0 00-.66.51l-31.94 26.15a4 4 0 00-.29 5.92l17.05 17.06a4 4 0 005.37.26zM224 375.08l-78.07-63.92a32 32 0 00-20.28-7.16H64v-96h50.72a4 4 0 002.82-6.83l-24-24a4 4 0 00-2.82-1.17H56a24 24 0 00-24 24v112a24 24 0 0024 24h69.76l91.36 74.8a8.27 8.27 0 00.66.51 23.93 23.93 0 0025.85 1.69A24.49 24.49 0 00256 391.45v-50.17a4 4 0 00-1.17-2.82l-24-24a4 4 0 00-6.83 2.82zM125.82 336zM352 256c0-24.56-5.81-47.88-17.75-71.27a16 16 0 00-28.5 14.54C315.34 218.06 320 236.62 320 256q0 4-.31 8.13a8 8 0 002.32 6.25l19.66 19.67a4 4 0 006.75-2A146.89 146.89 0 00352 256zM416 256c0-51.19-13.08-83.89-34.18-120.06a16 16 0 00-27.64 16.12C373.07 184.44 384 211.83 384 256c0 23.83-3.29 42.88-9.37 60.65a8 8 0 001.9 8.26l16.77 16.76a4 4 0 006.52-1.27C410.09 315.88 416 289.91 416 256z"/><path d="M480 256c0-74.26-20.19-121.11-50.51-168.61a16 16 0 10-27 17.22C429.82 147.38 448 189.5 448 256c0 47.45-8.9 82.12-23.59 113a4 4 0 00.77 4.55L443 391.39a4 4 0 006.4-1C470.88 348.22 480 307 480 256z"/></svg>',
  edytuj: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M384 224v184a40 40 0 01-40 40H104a40 40 0 01-40-40V168a40 40 0 0140-40h167.48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/><path d="M459.94 53.25a16.06 16.06 0 00-23.22-.56L424.35 65a8 8 0 000 11.31l11.34 11.32a8 8 0 0011.34 0l12.06-12c6.1-6.09 6.67-16.01.85-22.38zM399.34 90L218.82 270.2a9 9 0 00-2.31 3.93L208.16 299a3.91 3.91 0 004.86 4.86l24.85-8.35a9 9 0 003.93-2.31L422 112.66a9 9 0 000-12.66l-9.95-10a9 9 0 00-12.71 0z"/></svg>',
  deaktywuj: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><circle cx="256" cy="256" r="208" fill="none" stroke="currentColor" stroke-miterlimit="10" stroke-width="32"/><path fill="none" stroke="currentColor" stroke-miterlimit="10" stroke-width="32" d="M108.92 108.92l294.16 294.16"/></svg>',
  aktywuj: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M416 128L192 384l-96-96"/></svg>',
  zamknij: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M368 368L144 144M368 144L144 368"/></svg>',
  /* r59: tryb nocny/dzienny — ☀/🌙 z mockupu r57 (Ionicons v7 outline,
   * sunny/moon — ten sam zestaw co wybór r55; kolor dziedziczą z przycisku) */
  slonce: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-miterlimit="10" stroke-width="32" d="M256 48v48M256 416v48M403.08 108.92l-33.94 33.94M142.86 369.14l-33.94 33.94M464 256h-48M96 256H48M403.08 403.08l-33.94-33.94M142.86 142.86l-33.94-33.94"/><circle cx="256" cy="256" r="80" fill="none" stroke="currentColor" stroke-linecap="round" stroke-miterlimit="10" stroke-width="32"/></svg>',
  ksiezyc: '<svg class="ik" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M160 136c0-30.62 4.51-61.61 16-88C99.57 81.27 48 159.32 48 248c0 119.29 96.71 216 216 216 88.68 0 166.73-51.57 200-128-26.39 11.49-57.38 16-88 16-119.29 0-216-96.71-216-216z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/></svg>'
};

/* r47 (prośba Tomka: „ukryj to »Ustawienia strony (dla właściciela)«
 * chwilowo, jest niepotrzebne typowemu użytkownikowi"): przycisk
 * na ekranie logowania otwiera kartę, w której WŁAŚCICIEL wkleja
 * adres API i Client ID — trenerzy konfigurują się z linku
 * …/#api=…&klucz=… (parsowany niezależnie, patrz wczytajKonfig),
 * więc widzą tylko zbędny przycisk, a kliknięcie i wklejenie
 * śmieci do pól zepsułoby ICH urządzenie. CHWILOWO ukryte:
 * żeby przywrócić — zmień na true i opublikuj. Funkcja
 * pokazKonfiguracje() zostaje (wywołanie z konsoli nadal działa). */
var USTAWIENIA_WLASNICIELA = false;

/* r25: najstarsza wersja API (Apps Script), z jaką ta strona umie
 * współpracować. v0.2.4 = akcje grup (dodajGrupe/edytujGrupe/usunGrupe);
 * starszy serwer je odrzuci (NIEZNANA_AKCJA).
 * r70: v0.2.15 = dajRaport + rola w dajStan (moduł Raporty); bez roli
 * w dajStan strona działa, ale zakładki Raporty nie pokaże — jednak
 * wymagamy wprost nowszej wersji, żeby właściciel wiedział, co wdrożyć
 * (footer pokaże obie wersje). */
var MIN_WERSJA_API = 'v0.2.15';

/* r43: jak długo trener po ostatnim tapnięciu uchodzi za PRACUJĄCEGO na
 * przeglądanym dniu. Minęła północ, a on tapnął przed chwila → NIE
 * wyrywamy mu listy spod ręki (r42 przeskakiwało na dziś bez słowa —
 * siatka bielała w trakcie odhaczania); zostaje na swoim dniu i dostaje
 * baner z wyjaśnieniem. Apka otwarta od wczoraj (ostatni tap dawno temu)
 * → przeskok na dziś jak w r42, ale z widocznym komunikatem. */
var AKTYWNOSC_MS = 30 * 60 * 1000;

/** Porównanie wersji „vX.Y.Z" → -1 | 0 | 1 (liczbowo, nie leksykalnie). */
function porownajWersje(a, b) {
  var ka = String(a || '').replace(/^v/, '').split('.');
  var kb = String(b || '').replace(/^v/, '').split('.');
  for (var i = 0; i < 3; i++) {
    var x = parseInt(ka[i], 10) || 0;
    var y = parseInt(kb[i], 10) || 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

/** Czy serwer (arkusz) jest starszy, niż wymaga ta strona? */
function serwerZaStary() {
  return !!(S.stan && S.stan.wersja && porownajWersje(S.stan.wersja, MIN_WERSJA_API) < 0);
}

/** r25: baner o rozjeździe wersji (serwer starszy niż strona) — pokazywany
 * nad listą w obu widokach; znika sam, gdy właściciel wdroży nowy kod. */
function banerWersji() {
  if (!serwerZaStary()) return '';
  return '<div class="baner-wersji">' +
    '<b>Strona jest nowsza niż silnik po stronie Google</b> ' +
    '(serwer: ' + esc(S.stan.wersja) + ', strona: ' + WERSJA_UI + '). ' +
    'Dodawanie i edycja grup nie zadziała, dopóki właściciel nie wgra nowego kodu: ' +
    'script.google.com → projekt Dziennika → zaznacz cały kod (Ctrl+A) → wklej nowy → zapisz (Ctrl+S) → ' +
    'Wdróż → Zarządzaj wdrożeniami → ✎ → Nowa wersja → Wdróż. Po ok. minucie odśwież stronę.' +
    '</div>';
}

/* ------------------------------------------------ r34: zawsze najnowsza wersja */
/* Strona to APLIKACJA, nie stronyka: przy każdym uruchomieniu i każdym
 * powrocie do apki (odlokowanie telefonu, przełączenie karty) pytamy
 * o wersja.json z cache:'no-store' (plik generowany przy publikacji,
 * obok index.html). Gdy live jest NOWSZY niż ten egzemplarz:
 *  - nic nie wisi (pusta kolejka, nic w locie) → AUTO-PRZEŁADOWANIE
 *    (?aktualizacja=… omija cache HTML; ?v= przy skryptach wymusza
 *    świeże app.js/config.js) — użytkownik zawsze na najnowszej;
 *  - kolejka/wysyłka w toku → baner z przyciskiem „Zaktualizuj teraz"
 *    (kolejka jest w localStorage i drenuje się po powrocie — nic nie
 *    ginie, ale bez zgody użytkownika nie przerywamy mu pracy).
 * Strażnik anty-pętli: max jedno auto-przeładowanie na 30 s (gdyby
 * CDN trzymał starą wersję dłużej). Błędy sieci = cisza — kontrola
 * wersji NIE MA prawa zablokować działania apki. */
var OSTATNIE_SPRAWDZENIE_WERSJI = 0;
var KLUCZ_RELOADU = 'dziennik_auto_reload';

/* Czy jest coś, czego nie wolno nam stracić przeładowaniem? Wpis
 * W LOCIE, wpis w kolejce, pauza — ALBO wpis zapisany w localStorage,
 * którego jeszcze nie wczytaliśmy (start apki: wersja.json odpowiada
 * szybciej niż dajStan zdąży odtworzyć kolejkę — bez tego auto-reload
 * po kliknięciu „Zaktualizuj teraz" odpalałby się DRUGI raz, zanim
 * kolejka wróciła by do pamięci). */
function wisiZapisanaKolejka() {
  if (S.wLocie || S.kolejka.length || S.pauza) return true;
  if (KOLEJKA_WCZYTANA) return false; // już wczytana (i pusta) — bezpiecznie
  try {
    var d = JSON.parse(localStorage.getItem(KLUCZ_KOLEJKI) || 'null');
    if (d && Array.isArray(d.wpisy) && d.wpisy.length) return true;
  } catch (ign) {}
  return false;
}

function sprawdzWersjeStrony() {
  var teraz = Date.now();
  // r36: throttle 20 s (było 60) — visibilitychange i pageshow potrafią
  // strzelić podwójnie przy jednym powrocie do apki; anty-pętla i tak
  // siedzi w przeladujStrone (strażnik 30 s), więc krótszy throttle jest
  // bezpieczny, a aktualizacja dociera szybciej
  if (teraz - OSTATNIE_SPRAWDZENIE_WERSJI < 20000) return;
  OSTATNIE_SPRAWDZENIE_WERSJI = teraz;
  // r36: ?t= zostaje (dla cache przeglądarki), ale prawdziwe omijanie
  // CDN robi Service Worker (sw.js, {cache:'no-store'}) — Fastly na
  // GitHub Pages ignoruje query-stringi w kluczu cache (pomiar r36)
  fetch('wersja.json?t=' + teraz, { cache: 'no-store' })
    .then(function (odp) { return odp.ok ? odp.json() : null; })
    .then(function (d) {
      if (!d || !d.wersja) return;
      if (porownajWersje(String(d.wersja), WERSJA_UI) <= 0) {
        // mamy najnowszą — sprzątnij ewentualny baner, o ile był
        if (S.dostepnaWersja) { S.dostepnaWersja = null; if (S.stan) renderuj(); }
        return;
      }
      if (wisiZapisanaKolejka()) {
        // w trakcie pracy / kolejka jeszcze nie wróciła z localStorage —
        // nie przerywamy, tylko informujemy (ekran logowania: S.stan null
        // → cicho; banner nie ma gdzie wisieć, decyzja wróci przy
        // kolejnym sprawdzeniu po wczytaniu stanu)
        if (S.stan) { S.dostepnaWersja = String(d.wersja); renderuj(); }
        return;
      }
      przeladujStrone();
    })
    .catch(function () { /* offline / plik niedostępny — działamy dalej */ });
}

/* Przeładowanie z obejściem cache: ?aktualizacja= to unikalny URL →
 * przeglądarka pobiera ŚWIEŻY HTML, a ?v= przy skryptach (doklejane
 * przy publikacji) wyciąga nowe app.js/config.js. uzytkownik=true
 * (klik „Zaktualizuj teraz" w banerze) przeładowuje ZAWSZE — polecenie
 * człowieka jest niepodważalne; przeładowanie AUTOMATYCZNE ma strażnika
 * 30 s (krawędź CDN potrafi chwilę serwować starą wersję — bez
 * strażnika mielibyśmy pętlę przeładowań). */
function przeladujStrone(uzytkownik) {
  if (!uzytkownik) {
    var ostatni = 0;
    try { ostatni = parseInt(sessionStorage.getItem(KLUCZ_RELOADU) || '0', 10) || 0; } catch (ign) {}
    if (Date.now() - ostatni < 30000) return; // właśnie próbowaliśmy — nie zapętlamy
    try { sessionStorage.setItem(KLUCZ_RELOADU, String(Date.now())); } catch (ign) {}
  }
  location.href = location.pathname + '?aktualizacja=' + Date.now();
}

/* r34: baner „dostępna nowa wersja" (gdy auto-reload niemożliwy, bo
 * kolejka wisi) — renderowany obok banerWersji/banerPauzy */
function banerAktualizacji() {
  if (!S.dostepnaWersja) return '';
  return '<div class="baner-aktualizacji">' +
    '<span><b>Dostępna nowa wersja aplikacji</b> (masz ' + WERSJA_UI +
    ', jest ' + esc(S.dostepnaWersja) + '). Kolejka obecności jest zapisana i po aktualizacji sama się wyśle.</span>' +
    '<button onclick="przeladujStrone(true)">Zaktualizuj teraz</button>' +
    '</div>';
}

/* r31: baner pauzy wysyłki — widoczny, gdy kolejka czeka na ponowne
 * logowanie (BLAD_TOKENA) albo powrót arkusza (ARKUSZ_BRAK), a nakładka
 * została ukryta („Później — pokaż listę"). Kliknięciom podczas pauzy
 * NIE ginie: dokładają się do kolejki (drenują po powrocie sesji). */
function banerPauzy() {
  if (!S.pauza || !S.kolejka.length) return '';
  return '<div class="baner-wersji" id="baner-pauzy" style="border-color:var(--info);background:var(--tlo);color:var(--info)">' +
    (S.pauza === 'sesja'
      ? '<b>Sesja wygasła</b> — ' + S.kolejka.length + ' zmian czeka w kolejce. ' +
        'Zaloguj się ponownie, a lista dokończy wysyłkę do arkusza. '
      : '<b>Arkusz chwilowo niedostępny</b> — ' + S.kolejka.length + ' zmian czeka w kolejce. ') +
    '<button class="btn-glowny" id="baner-pauzy-zaloguj" style="padding:8px 14px;border:none;border-radius:8px;font-size:.85rem">Zaloguj ponownie</button>' +
    '</div>';
}

/* r43: baner STAREGO SERWERA. Backend v0.2.8 zwracał po każdym zapisie
 * „stan dnia" = wszyscy obecni całego miesiąca (duchy). Strona teraz
 * wykrywa to po treści odpowiedzi (wysylaKolejke: dzień z mapy wygrywa),
 * więc lista jest poprawna od razu — ale właściciel ma wiedzieć, że serwer
 * wymaga aktualizacji do v0.2.9. Znika sam po wdrożeniu nowego backendu.
 * r43 (granica miesiąca): baner widać od zalogowania na serwerze v0.2.8
 * (ta wersja MA ten błąd — nie czekamy na pierwszy zapis), a na v0.2.9+
 * nigdy — nawet gdyby flaga wisiała z przed wdrożenia. */
function serwerZBledemDnia() {
  var w = S.stan && S.stan.wersja;
  if (!w) return !!S.serwerZDuchami;                      // wersja nieznana → tylko fakt z odpowiedzi
  if (porownajWersje(w, 'v0.2.9') >= 0) return false;     // v0.2.9+: naprawione
  return !!S.serwerZDuchami || porownajWersje(w, 'v0.2.8') === 0;
}

function banerSerwera() {
  if (!serwerZBledemDnia()) return '';
  return '<div class="baner-wersji" id="baner-serwera">' +
    '<b>Serwer ' + esc((S.stan && S.stan.wersja) || '?') + ' ma błąd stanu dnia</b> ' +
    '(po zapisie zwraca obecności z całego miesiąca). Strona odrzuca błędne odpowiedzi, więc ' +
    'w bieżącym miesiącu lista jest zgodna z arkuszem; dni z poprzedniego miesiąca mogą być ' +
    'niekompletne. Właściciel: wgraj backend v0.2.9 ' +
    '(script.google.com → Wdróż → Zarządzaj wdrożeniami → ✎ → Nowa wersja → Wdróż).' +
    '</div>';
}

/* r43: baner DNIA. Lista pokazuje dzień ≠ dziś, ale data NIE została
 * wybrana ręcznie — czyli minęła północ, a trener pracuje dalej na
 * wczorajszym dniu (wrocNaDzisiejszyDzien zostawił mu go z szacunku
 * dla aktywnej pracy). Mówimy wprost, POD JAKĄ DATĄ lecą zapisy, i
 * dajemy jeden klik na dziś. Ręczny wybór daty ma swój znak (pomarańczowe
 * pole, r42) — tego banera nie potrzebuje. r87: ręcznego wyboru już nie
 * ma (pole disabled) — baner to jedyny widok dnia ≠ dziś. */
function banerDnia() {
  if (!S.stan || S.dataRecznie || S.data === lokalnaData(new Date())) return '';
  return '<div class="baner-aktualizacji baner-dnia" id="baner-dnia">' +
    '<span><b>Kalendarz: ' + formatujDate(lokalnaData(new Date())) +
    ' · lista: ' + formatujDate(S.data) + '</b> — minęła północ, zapisy trafiają na ' +
    formatujDate(S.data) + ' (dzień z otwarcia listy).</span>' +
    '<button onclick="idzNaDzis()">Przejdź na dziś</button>' +
    '</div>';
}

/** r43: klik „Przejdź na dziś" z banera dnia — świadoma decyzja trenera. */
function idzNaDzis() {
  S.data = lokalnaData(new Date());
  S.dataRecznie = false;
  renderuj();
  if (TOKEN && !S.wLocie && !S.kolejka.length && !S.pauza) odswiezStan(null, null, null, true);
}

/* r43: widoczny komunikat po AUTOMATYCZNYM przeskoku na dziś (apka leżała
 * od wczoraj). Do r42 siatka po prostu bielała — trener nie wiedział, że
 * patrzy już na inny dzień. Snackbar nad stopką (jak .ponow), znika sam. */
var TIMER_TOASTU = null;
var TIMER_TOASTU_A4 = null;   // r77: toast-przypomnienie „papier A4" przy wydruku
var TIMER_TOASTU_POWROT = null;   // r78: toast powrotu z okna drukowania
function toastPolnoc(dzis) {
  var el = document.getElementById('toast-polnoc');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast-polnoc';
    el.className = 'toast-info';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  /* r46: stopka leży na końcu strony (nie przyklejona) — toast siedzi
   * po prostu przy dolnej krawędzi ekranu, stały odstęp */
  el.style.bottom = '20px';
  el.textContent = 'Przeszła północ — lista pokazuje dziś (' +
    formatujDate(dzis) + '). Wczorajsze zapisy zostały pod wczorajszą datą.';
  el.classList.add('pokaz');
  if (TIMER_TOASTU) clearTimeout(TIMER_TOASTU);
  TIMER_TOASTU = setTimeout(function () { el.classList.remove('pokaz'); }, 9000);
}

/* r19→r25: komunikat gdy /exec nie odpowiada stronie. Dwie przyczyny:
 * dostęp „tylko ja" (401 bez CORS) albo MARTWY adres (usunięte wdrożenie —
 * r25: właśnie to się stało: aktualizacja przez usunięcie starego
 * wdrożenia zabija stary adres; nowe wdrożenie dostaje nowy URL). */
var PRZYCISK_DOSTEP =
  'Arkusz (API) nie odpowiada stronie. Najczęstsze przyczyny:\n' +
  '1) We wdrożeniu „Kto ma dostęp” nie stoi „Każdy” — Właścicielu: Apps Script → Wdróż → ' +
  'Zarządzaj wdrożeniami → ✎ → „Kto ma dostęp”: Każdy → Wdróż.\n' +
  '2) Adres wdrożenia przestał działać — np. przy aktualizacji usunięto stare wdrożenie ' +
  '(usunięty adres nie wraca, każde nowe wdrożenie dostaje NOWY adres). Właścicielu: ' +
  'Wdróż → Zarządzaj wdrożeniami → skopiuj adres istniejącego wdrożenia (ikonka 🌐, ' +
  'kończy się na /exec) i prześlij go Zetowi — wpisze go w konfiguracji strony.';

/* ------------------------------------------------ konfiguracja (config.js + localStorage + #hash) */
var K = (function () {
  var dane = { API: '', KLUCZ: '' };
  // plik config.js = wgłębiona konfiguracja strony (r19: to co Zet wgrywa
  // na stałe do GitHuba jest źródłem prawdy dla wszystkich odwiedzających)
  var zPliku = { API: '', KLUCZ: '' };
  if (typeof KONFIG === 'object' && KONFIG) {
    if (KONFIG.API) zPliku.API = String(KONFIG.API);
    if (KONFIG.KLUCZ) zPliku.KLUCZ = String(KONFIG.KLUCZ);
  }
  // r26: PRIORYTET PLIKU nad localStorage. Dotąd zapisane w przeglądarce
  // ustawienia nadpisywały config z GitHuba — gdy adres wdrożenia się
  // zmieniał (r25: usunięte wdrożenie = martwy URL), każdy, kto był kiedyś
  // na stronie, celował w 404 mimo poprawnego pliku. Teraz: plik wygrywa,
  // localStorage tylko DOPEŁNIA brakujące pole (karta ustawień ma sens
  // tylko zanim Zet wgrybie config). Śmieć w localStorage nie przechodzi
  // (walidacja formatu zostaje).
  try {
    var zapisane = JSON.parse(localStorage.getItem('konfig') || '{}');
    if (!zPliku.API && /^https:\/\/.+\/exec$/.test(String(zapisane.API || ''))) zPliku.API = String(zapisane.API);
    if (!zPliku.KLUCZ && /^[\w.-]+\.apps\.googleusercontent\.com$/.test(String(zapisane.KLUCZ || ''))) zPliku.KLUCZ = String(zapisane.KLUCZ);
  } catch (ign) { }
  dane.API = zPliku.API;
  dane.KLUCZ = zPliku.KLUCZ;
  // link dla trenerów: …/#api=…&klucz=… — nadal najsilniejszy (jednorazowe
  // podmienienie adresu, np. awaryjne przed publikacją configu)
  var czesci = (location.hash || '').replace(/^#/, '').split('&');
  var zLinku = false;
  czesci.forEach(function (c) {
    var m = /^(api|klucz)=(.+)$/.exec(decodeURIComponent(c));
    if (!m) return;
    if (m[1] === 'api' && m[2]) { dane.API = m[2]; zLinku = true; }
    if (m[1] === 'klucz' && m[2]) { dane.KLUCZ = m[2]; zLinku = true; }
  });
  if (zLinku) {
    try { localStorage.setItem('konfig', JSON.stringify(dane)); } catch (ign) { }
    history.replaceState(null, '', location.pathname); // czyścimy hash
  }
  return dane;
})();

function zapiszKonfiguracje(api, klucz) {
  K.API = String(api || '').trim();
  K.KLUCZ = String(klucz || '').trim();
  try { localStorage.setItem('konfig', JSON.stringify(K)); } catch (ign) { }
}

/* ------------------------------------------------ warstwa API (fetch → /exec) */
function wywolaj(akcja, dane, cb) {
  if (!K.API) {
    // strona jeszcze niepodłączona do arkusza — nie strzelamy fetchem
    // w samą siebie (r17: stąd brał się „JSON.parse: unexpected character")
    cb({ message: 'Strona nie ma jeszcze połączenia z arkuszem — właściciel kończy podłączenie (brakuje adresu API).' });
    return;
  }
  var body = Object.assign({ akcja: akcja }, dane || {});
  fetch(K.API, {
    method: 'POST',
    // text/plain = proste żądanie CORS (bez preflight OPTIONS,
    // którego Apps Script nie obsługuje)
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body)
  }).then(function (odp) {
    // Apps Script odpowiada JSON-em; zły adres potrafi zwrócić stronę
    // HTML (np. 404) — wtedy czytelny komunikat, nie „JSON.parse:…"
    return odp.text();
  }).then(function (tekst) {
    var wynik;
    try { wynik = JSON.parse(tekst); }
    catch (nieJson) {
      // r19: Apps Script z dostępem „tylko ja" odsyła stronę HTML (401)
      // — poznamy po sygnaturze Google, gdy treść jest czytelna
      if (/^\s*<!DOCTYPE/i.test(tekst) &&
          /ppConfig|accounts\.google\.com|googleusercontent|ServiceLogin/i.test(tekst)) {
        cb(null, { ok: false, blad: 'DOSTEP_ZABRONIONY' });
        return;
      }
      cb({ message: 'Pod tym adresem nie ma naszego API — sprawdź, czy adres kończy się na /exec (Wdróż → Zarządzaj wdrożeniami → 🌐).' });
      return;
    }
    cb(null, wynik);
  }).catch(function (bladSieci) {
    // r19: Google przy 401 NIE wysyła nagłówków CORS → przeglądarka
    // widzi zwykły błąd sieci. Adres w script.google.com + ten błąd
    // = niemal na pewno wdrożenie z dostępem „tylko ja”.
    if (/script\.google\.com/.test(K.API)) {
      cb(null, { ok: false, blad: 'DOSTEP_ZABRONIONY' });
      return;
    }
    cb({ message: 'Brak połączenia z arkuszem (serwer nie odpowiada). Sprawdź internet i odśwież stronę; jeśli trwa to dłużej — zgłoś właścicielowi.' });
  });
}

/* token Google (GIS) — doklejany do KAŻDEGO żądania wymagającego logowania */
var TOKEN = '';

/* r28: czy user właśnie świadomie się wylogował — tłumi One Tap na
 * najbliższym ekranie logowania (nie wsuwamy konta zaraz po Wyloguj);
 * resetowane przy wejściu na stronę (F5 = świadome odwiedzenie) */
var WYLOGOWANY_WLASNIE = false;

/* ------------------------------------------------ stan aplikacji */
var S = {
  /* r42: S.data + dataRecznie. Do r41 data przeglądanego dnia ustawiała
   * się RAZ (pierwszy stan: dzisiaj z serwera) i już nie ruszała — apka
   * otwarta przez noc (PWA, karta treningu) pokazywała rano WCZORAJSZY
   * dzień z wczorajszymi obecnościami; dodanie osoby przerysowywało listę,
   * więc wyglądało to jak „obecności z poprzedniego dnia pojawiły się
   * po dodaniu". Teraz: powrót do apki = przeskok na dziś, ale TYLKO
   * gdy trener nie wybrał daty ręcznie (dataRecznie=true nietykalne do
   * odświeżenia strony — to świadome przeglądanie historii). */
  stan: null,            // odpowiedź dajStan
  data: '',              // RRRR-MM-DD wybranej daty
  dataRecznie: false,    // r42: true = trener sam wybrał datę (nie auto-dzisiaj)
  /* r43: ostatni tap w kafel (ms). Po północy decyduje, czy trener
   * PRACUJE na przeglądanym dniu (ostatniTap < AKTYWNOSC_MS temu → dzień
   * zostaje, tylko baner) czy apka leżała od wczoraj (→ przeskok na dziś). */
  ostatniTap: 0,
  /* r43: „dziś" w chwili ostatniego renderu listy. Inne niż dziś = minęła
   * północ od rysunku → przed tapem i w ticku automatu trzeba przerysować
   * (pomarańczowa data + baner dnia), inaczej trener tapie w listę, która
   * wygląda jak dzisiejsza. */
  dzienRenderu: '',
  /* r43: serwer w stylu v0.2.8 — stanDnia z całego miesiąca (patrz
   * wysylaKolejke i banerSerwera). Ustawiane po TREŚCI odpowiedzi, nie
   * po numerze wersji. */
  serwerZDuchami: false,
  /* r44: dźwięk tapnięcia (domyślnie wł.; wybór pamięta localStorage —
   * przełącznik 🔊/🔇 w stopce, obok trybów). Czytany przy starcie (initDzwieku). */
  dzwiek: true,
  /* r59: motyw „dzien"/„noc" (projekt r57, wersja pierwotna) — ustawia
   * initMotywu() (localStorage „trybNocny"; bez wyboru → noc, r60); czyta go
   * stopka (ikona ☀/🌙) i ustawMotyw (atrybut na <html>, theme-color). */
  temat: 'dzien',
  grupa: '*',            // '*' = wszystkie
  sortowanie: 'imie',    // 'imie' | 'nazwisko'
  szukane: '',
  trybCzlonkowie: false, // czy otwarty widok członków
  /* r70: moduł Raporty — widok tylko dla roli admin (S.stan.rola);
   * raport = ostatnia odpowiedź dajRaport, raportLaduje/raportBlad =
   * stany pobierania (przełączanie miesiąca w locie) */
  trybRaporty: false,
  raport: null,
  raportLaduje: false,
  raportBlad: '',
  /* r41: kluczem intencji jest PARA (zawodnik, dzień) — „id|data". Do r40
   * mapy były po samym id, więc intencja z INNEGO dnia „prześwitywała"
   * na kafel w dniu przeglądanym (pomarańczowy bez powodu) i KOALESCOWAŁA
   * z intencją dnia bieżącego (zapis dnia A nadpisywany przez tapy
   * w dniu B). Uwaga na F5: data w kluczu żyje tak krótko jak intencja,
   * więc po powrocie kolejka i licznik rozjechałyby się datą — dlatego
   * wisiace/tapy/bledyKafli są POCHODNE (sync z kolejki) albo ulotne
   * (licznik tapów i błysk błędu giną z przeładowaniem, z założenia). */
  tapy: {},              // { 'id|RRRR-MM-DD': {n: liczba tapów, t: timestamp} }
  timery: {},            // timery resetu tapów per 'id|data'
  wisiace: {}            // { 'id|RRRR-MM-DD': 'zapis'|'usun' } — wyliczane
  /* r32: { idZawodnika: timestamp } — kafel, którego OSTATNIA operacja
   * padła (sieć/biznesowy). Przez BLYK_BLEDU_MS od tego momentu kafelHtml
   * dorysowuje krótki czerwony błysk wypełnienia (klasa .blad), potem
   * znika (render po timerze). Wypełnienie kafla to przez cały czas prawda z arkusza —
   * błysk to tylko sygnał „coś nie wyszło"; KTO i CO opisuje dymek
   * „Ponów" (opisBleduObecnosci). r41: klucz 'id|data' — błysk dotyczy
   * operacji konkretnego DNIA (wpis z kolejki), nie zawodnika w ogóle. */
  , bledyKafli: {}
  /* r30: kolejka FIFO obecności (ustalenie B z rundy 30). Intencje lecą
   * do serwera PO JEDNEJ (jedna w locie), w kolejności tapnięć — koniec
 * z równoległymi żądaniami, które serwer i tak serializuje LockService'm
 * (waitLock(10 s) potrafił wybuchnąć przy serii szybkich tapnięć),
 * a odpowiedzi wracały w złej kolejności i nadpisywały stan starszą
 * odpowiedzią. Koalescing per (zawodnik, dzień) — r41: tapnięcie tej
 * samej osoby W TYM SAMYM DNIU nadpisuje jej NIEWYSŁANY wpis (ostatnia
 * intencja wygrywa); wpis innego dnia zostaje. Kafel „w locie" jest
 * zablokowany — jego tap jest ignorowany (tapZawodnika).
   * Błąd pojedynczej operacji = powrót tego kafla do prawdy arkusza +
   * dymek „Ponów", kolejka leci
   * dalej. „wisiace" jest odtąd WYLICZANE z kolejki+wLocie (pomocnicze
   * pole zsynchronizowane przy każdej zmianie — patrz zsynchronizujWisiace).
   * r31: wpis {id, akcja, data} — data tapnięcia jawnie w wpisie
   * (zmiana daty mid-drain nie wysyła pod złą datę); kolejka żyje
   * w localStorage (przetrwa F5/zamknięcie karty), a pauza=true
   * wstrzymuje wysyłkę do ponownego zalogowania (BLAD_TOKENA) albo
   * powrotu arkusza (ARKUSZ_BRAK). */
  , kolejka: []          // NIEWYSŁANE intencje: {id, akcja, data}
  , wLocie: null         // wpis wysłany właśnie do serwera (lub null)
  , pauza: null          // 'sesja' | 'arkusz' | null — wstrzymana wysyłka
  , dostepnaWersja: null // r34: nowa wersja na serwerze, gdy kolejka blokuje auto-reload (baner)
  /* r39: monitor (pill „X/Y obecnych") liczy się NA BIEŻĄCO ze stanu
   * (patrz monitorPrzesylania) — lewa = prawda arkusza + wLocie + kolejka
   * (projekcja dnia), prawa = potwierdzone zapisy dnia. Liczniki sesyjne
   * r38 (tapySesja/przeslaneSesja) SKASOWANE: transakcje nie mówią
   * trenerowi, ilu jest obecnych. */
};

/* ------------------------------------------------ sesja (r28)
 * Przeładowanie strony (F5) dotąd wyrzucało do logowania: token GIS
 * żył tylko w pamięci strony. Teraz zapisujemy go w localStorage —
 * odświeżenie strony = od razu apka, bez klikania Google. Wygasły token
 * (Google ID ma ~1 h) → BLAD_TOKENA → czyszczony i One Tap przywraca
 * logowanie jednym klikiem. „Wyloguj" czyści token na pewno.
 * localStorage jest OK: to krótkożyjący token wystawiony dla TEJ strony
 * (aud), nie hasło; ktoś z dostępem do przeglądarki ma i tak dostęp
 * do zalogowanej sesji Google. */
var KLUCZ_SESJI = 'dziennik_token';

function zapiszSesje(token) {
  try { localStorage.setItem(KLUCZ_SESJI, token); } catch (ign) {}
}
function wyczyscSesje() {
  try { localStorage.removeItem(KLUCZ_SESJI); } catch (ign) {}
}
function odczytajSesje() {
  try { return localStorage.getItem(KLUCZ_SESJI) || ''; } catch (ign) { return ''; }
}

/* r31: kolejka obecności w localStorage — F5/zamknięcie karty w trakcie
 * wysyłki NIE gubi nieodesłanych kliknięć. Zapisujemy tylko wewnętrzne
 * intencje (id zawodnika, akcja, data) + e-mail właściciela kolejki —
 * po powrocie DRENUJEMY TYLKO WŁASNE intencje (na wspólnym urządzeniu
 * ktoś inny zalogowany NIE wysyła cudzych obecności). „Wyloguj" czyści
 * (osoba przejmująca urządzenie nie dziedziczy intencji). Format:
 * {email, wpisy:[{id, akcja, data}]}. */
var KLUCZ_KOLEJKI = 'dziennik_kolejka';

/* r31: czy kolejka została już wczytana z localStorage przy tym stanie
 * strony (wczytujemy RAZ, przy pierwszym udanym dajStan — potem S.kolejka
 * jest żywa i sami ją utrzymujemy w zapisie). */
var KOLEJKA_WCZYTANA = false;

function zapiszKolejke() {
  try {
    localStorage.setItem(KLUCZ_KOLEJKI, JSON.stringify({
      email: (S.stan && S.stan.email) || '',
      wpisy: S.kolejka
    }));
  } catch (ign) { /* brak localStorage = kolejka tylko w pamięci */ }
}

/** Odtwarza kolejkę z localStorage RAZ, po pierwszym udanym dajStan
 * (wcześniej nie ma stanu, na którym można pracować). Tylko WŁASNE
 * wpisy (e-mail z zapisu musi pasować do zalogowanego) — na wspólnym
 * urządzeniu cudze intencje są porzucane, nie drenowane. Skandaliczne
 * wpisy (dziwny JSON, brak pól) są pomijane. */
function odczytajKolejke() {
  var dane = null;
  try { dane = JSON.parse(localStorage.getItem(KLUCZ_KOLEJKI) || 'null'); } catch (ign) { return; }
  if (!dane || !Array.isArray(dane.wpisy)) return;
  var moja = !dane.email || !S.stan || !S.stan.email || dane.email === S.stan.email;
  var czysta = [];
  if (moja) {
    dane.wpisy.forEach(function (w) {
      if (!w || typeof w.id !== 'string' || !w.id) return;
      if (w.akcja !== 'zapiszObecnosc' && w.akcja !== 'usunObecnosc') return;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(w.data || ''))) return;
      czysta.push({ id: w.id, akcja: w.akcja, data: String(w.data) });
    });
  }
  if (czysta.length) S.kolejka = czysta;
  else {
    // cudza kolejka albo zmurszały zapis — czyścimy, żeby nie wisiał
    try { localStorage.removeItem(KLUCZ_KOLEJKI); } catch (ign) {}
  }
}

/* r32: KONIEC optymizmu kolejki. Do v0.3.0 funkcja
 * przywrocOptymizmKolejki() nanosiła czekające intencje na świeży stan
 * (kafel „już zielony" przed potwierdzeniem). W modelu pesymistycznym
 * r32 S.stan.obecnosci to WYŁĄCZNIE prawda z arkusza: podstawiamy ją
 * wprost (dajStan / stan z odpowiedzi mutacji), a czekające intencje żyją
 * tylko w S.kolejce i S.wLocie. KafelHtml rysuje je kolorem (r40:
 * pomarańczowy/czerwony do czasu odpowiedzi), nie dotykając stanu. Merge
 * upraszcza się z „nakładania intencji na odpowiedź" do prostego
 * podstawienia dnia — mniej miejsc, gdzie stan lokalny mógł rozjechać
 * się z arkuszem. */

/* ------------------------------------------------ pomocnicze */
function lokalnaData(d) {
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}

/* r44: jedyny format daty PISANY przez apkę — dd.mm.rrrr (zgłoszenie
 * Tomka: „wszystkie daty w apce i w arkuszu w tym samym formacie").
 * Kropki, bo pole daty rysuje przeglądarka wg języka urządzenia (na
 * polskich = dd.mm.rrrr i tego nie da się narzucić) — kropki wszędzie
 * znaczy JEDEN wygląd. Wejście: 'RRRR-MM-DD' (wewnętrzny format API). */
function formatujDate(iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? m[3] + '.' + m[2] + '.' + m[1] : String(iso || '');
}
function polskieDni(dzien) {
  return ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'][dzien];
}
function dlugaData(iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return polskieDni(d.getDay()) + ', ' + Number(m[3]) + ' ' +
    ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca',
     'sierpnia', 'września', 'października', 'listopada', 'grudnia'][d.getMonth()] +
    ' ' + m[1];
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* ------------------------------------------------ render główny */
function renderuj() {
  var app = document.getElementById('app');
  document.body.classList.remove('widok-raportow');   // r74: styl wydruku TYLKO w Raportach

  if (!S.stan) {
    app.innerHTML = '<div class="ekran-pelny"><div class="spinner"></div><p>Ładowanie…</p></div>';
    return;
  }
  if (S.stan.brakDostepu) {
    if (S.stan.arkuszBrak) {
      app.innerHTML =
        '<div class="ekran-pelny">' +
        '<h1>Problem z arkuszem</h1>' +
        '<p>Aplikacja nie może teraz dosięgnąć arkusza Google klubu (błąd po stronie API).</p>' +
        '<p><b>Co zrobić:</b> odśwież stronę za chwilę; jeśli problem trwa, zgłoś to właścicielowi (menu 📗 w arkuszu → „Pokaż wersję i stan").</p>' +
        '<button class="btn-glowny" style="padding:12px 20px;border:none;border-radius:10px" onclick="location.reload()">Spróbuj ponownie</button>' +
        '<p style="font-size:.8rem">' + WERSJA_UI + '</p>' +
        '</div>';
      return;
    }
    app.innerHTML =
      '<div class="ekran-pelny">' +
      '<h1>Brak dostępu</h1>' +
      (S.stan.pustaLista
        ? '<p>Biała lista jest jeszcze pusta. Właściciel musi dodać adresy e-mail w zakładce <b>Biala_lista</b> w arkuszu.</p>'
        : '<p>Konto <b>' + esc(S.stan.email || '(nieznane)') + '</b> nie ma dostępu do dziennika.</p>' +
          '<p>Poproś właściciela klubu o dodanie Twojego adresu do białej listy (zakładka <b>Biala_lista</b> w arkuszu) — potem odśwież tę stronę.</p>') +
      '<button class="link-tryb" onclick="wyloguj()">Zaloguj się jako ktoś inny</button>' +
      '<p style="font-size:.8rem">' + WERSJA_UI + '</p>' +
      '</div>';
    return;
  }

  if (S.trybCzlonkowie) { renderujCzlonkow(app); return; }
  if (S.trybRaporty) { renderujRaporty(app); return; }   // r70: moduł Raporty

  var lista = widoczni();
  var monitor = monitorPrzesylania();
  S.dzienRenderu = lokalnaData(new Date()); // r43: „dziś" w chwili tego rysunku

  var html =
    '<div class="topbar">' +
      /* r37: jeden topbar dla WSZYSTKICH szerokości (8 punktów przeglądu
       * UI): bez tytułu „Obecność" (każdy wie, co to za apka — miejsce
       * cenne), kompaktowa data, lupa 🔍 rozwijająca drugi wiersz szukaj
       * (wsędzie, nie tylko na telefonie — wzorzec r29), sort JEDNYM
       * przyciskiem ⇅ (tap: imię ⇄ nazwisko), „👥 Członkowie" na
       * desktopie (na telefonie i tak siedzi w pasku na dole, r29).
       * r39: pill po lewej to MONITOR OBECNOŚCI „X/Y obecnych" (patrz
       * monitorPrzesylania): lewa = stan ustawiony lokalnie (+1/−1
       * od razu), prawa = potwierdzone przez arkusz; granat „leci"
       * dopóki coś leci/czeka w kolejce. */
      '<div class="rzad1">' +
        '<span class="licznik' + (monitor.wisi ? ' leci' : '') + '" title="Obecni ustawieni (kafle: tap +1, trzy tapy −1) / potwierdzone zapisem w arkuszu. Równe liczby = wszystko przesłane.">' +
          monitorTekst() + '</span>' +
        /* r42: klasa .data-inna wyraźnie znakuje, że przeglądany dzień
         * to NIE dziś (pomarańczowe tło pola daty + title „wróć na dziś").
         * Do r42 wyglądało identycznie jak bieżący dzień — główny powód,
         * dla którego wczorajsze obecności myliły się z dzisiejszymi. */
        '<span class="btn-data' + (S.data === lokalnaData(new Date()) ? '' : ' data-inna') + '"' +
          (S.data === lokalnaData(new Date()) ? '' : ' title="Przeglądasz inny dzień niż dzisiaj — zapisy trafiają pod tę datę. Przycisk „Przejdź na dziś" pod paskiem wraca na dziś"') +
          /* r52 (prośba Tomka: „usuń ikonkę kalendarza na początku
           * i na końcu"): 1) emoji 📅 PRZED polem daty usunięte z markupu;
           * 2) systemowa ikonka kalendarza WEWNĄTRZ pola date ukryta
           * w CSS (::-webkit-calendar-picker-indicator w index.html).
           * Pole działa bez zmian — na telefonie tap w pole i tak
           * otwiera kalendarz; na desktopie datę wpisuje się ręcznie
           * lub banerem „Przejdź na dziś" (r42, bez zmian).
           * r53 (po zrzucie od Tomka: ikonka wciąż widoczna na jego
           * urządzeniu — Firefox, w przeciwieństwie do Chromium/Safari,
           * NIE udostępnia ::-webkit-calendar-picker-indicator, więc
           * reguła z r52 tam nic nie robi; prośba: „ikonka musi zostać
           * ukryta we wszystkich wersjach — stacjonarna i mobilna
           * (Android/iPhone), nie chcę jej, bo zajmuje miejsce"):
           * rozwiązanie NIEZALEŻNE od przeglądarki. Widoczny jest NASZ
           * tekst (.data-tekst, format DD.MM.YYYY), a prawdziwe pole
           * #data to niewidzialna nakładka (position:absolute;
           * opacity:0) przykrywająca całą pastylkę — ikonka systemowa
           * rysuje się WEWNĄTRZ niewidzialnego pola, więc jej nie widać
           * w ŻADNEJ przeglądarce. Tap/klik w pastylkę trafia w pole
           * → na telefonie otwiera się kalendarz jak dotąd, na
           * desktopie ikonka wskaźnika (niewidzialna, ale klikalna)
           * po prawej stronie pastylki otwiera kalendarz; datę można
           * też wpisać ręcznie. Pastylka zwęża się do szerokości
           * tekstu — ikonka nie zabiera miejsca. Zmiana daty: pole
           * „change" → S.data → renderuj() → świeży .data-tekst. */
          '><span class="data-tekst" aria-hidden="true">' + esc(formatujDate(S.data)) + '</span>' +
          /* r87 (decyzja Tomka: „wyłącz ten przycisk"): pole #data
           * DISABLED — nakładka zostaje (ukrywa ikonę systemową, r53),
           * ale nie przyjmuje klików, więc kalendarz się nie otwiera. */
          '<input type="date" class="data-input" id="data" value="' + S.data + '" max="' + lokalnaData(new Date()) + '" disabled aria-label="Data zajęć (przeglądany dzień)"></span>' +
        '<button class="btn-ikona btn-sort-mobilny" id="btn-sort-k" title="Sortowanie: imię ⇄ nazwisko">' + IKONY.sort + '<span class="lbl-tb">' +
          (S.sortowanie === 'nazwisko' ? 'Nazwisko' : 'Imię') + '</span></button>' +
        '<button class="btn-ikona btn-szukaj-mobilny" id="btn-szukaj" title="Szukaj">' + IKONY.szukaj + '</button>' +
        /* r46: 👥 wraca do topbara na telefonie (sama ikona — .lbl-tb chowa
         * tekst ≤640 px), bo stopka przestała być przyklejona do dołu;
         * r55: 👥 → Ionicons (IKONY.czlonkowie) */
        '<button class="btn-ikona" id="btn-czlonkowie" title="Członkowie: dodaj, import, edycja">' + IKONY.czlonkowie + '<span class="lbl-tb">Członkowie</span></button>' +
        /* r70: Raporty — TYLKO dla roli admin (dajStan dokleja rola;
         * prawdziwy zamek siedzi w dajRaport po stronie serwera) */
        (S.stan.rola === 'admin'
          ? '<button class="btn-ikona" id="btn-raporty" title="Raporty obecności (miesięczne)">' + IKONY.raporty + '<span class="lbl-tb">Raporty</span></button>'
          : '') +
      '</div>' +
      /* r29→r37: drugi wiersz szukaj rozwijany lupą — dotąd tylko mobile,
       * teraz na każdym ekranie (pole „Szukaj…" znika z pierwszego
       * wiersza; focus po rozwinięciu, filtrowanie w locie).
       * r45 (prośba Tomka: „ukryj wybór grup w oknie głównym — domyślnie
       * ustawienie na wszystkich"): wybór grup MIESZKA w tej szufladzie,
       * pod polem szukaj. W głównym widoku zero paska grup — domyślnie
       * lista pokazuje WSZYSTKICH (S.grupa='*'); gdy grupa jest wybrana,
       * pod topbarem pojawia się wąski pasek aktywnego filtra (niżej). */
      '<div class="rzad2 rzad2-mobilny' + (S.szukane ? ' otwarty' : '') + '" id="rzad2-mobilny"' + (S.szukane ? ' data-otwarty="1"' : '') + '>' +
        '<input class="szukaj" id="szukaj-mobilny" type="search" placeholder="Szukaj…" value="' + esc(S.szukane) + '">' +
        '<div class="grupy grupy-w-szufladzie">' +
          przyciskGrupy('*', 'Wszystkie') +
          S.stan.grupy.map(function (g) {
            return przyciskGrupy(g.kod, g.nazwa || g.kod);
          }).join('') +
          // r24: zarządzanie grupami z apki („zmiany tylko przez apkę");
          // puste grupy w arkuszu = ten jedyny przycisk zamiast pustego paska
          (S.stan.grupy.length === 0
            ? '<button data-grupa="__nowa" class="grupa-nowa" title="Dodaj pierwszą grupę">' + IKONY.dodajGrupe + 'Dodaj grupę</button>'
            : '<button data-grupa="__nowa" class="grupa-nowa" title="Dodaj grupę">' + IKONY.dodajGrupe + '</button>') +
        '</div>' +
      '</div>' +
    '</div>' +
    /* r45: pasek aktywnego filtra — TYLKO gdy wybrana grupa (S.grupa !==
     * '*'): bez niego trener by nie wiedział, czemu lista jest krótka.
     * Dotknięcie aktywnej grupy = jej edycja (istniejąca delegacja .grupy
     * button), „✕ Wszyscy" = powrót do pełnej listy. */
    (S.grupa !== '*'
      ? '<div class="grupy grupy-filtr">' +
          przyciskGrupy(S.grupa, nazwaGrupy(S.grupa)) +
          '<button data-grupa="*" class="grupa-wylacz" title="Pokaż wszystkich zawodników">' + IKONY.zamknij + 'Wszyscy</button>' +
        '</div>'
      : '') +
    banerWersji() +
    banerSerwera() +
    banerPauzy() +
    banerAktualizacji() +
    banerDnia() +
    '<div class="lista">' +
      lista.map(kafelHtml).join('') +
      (S.bladAkcji ? dymekBledu() : '') +
      (lista.length === 0 ? '<p class="oplucie" style="text-align:center">Brak zawodników spełniających kryteria.</p>' : '') +
    '</div>' +
    '<div class="stopka">' +
      /* r56 (prośba Tomka): e-mail/wersja/Wyloguj POD przyciskami trybów —
       * tryby i dźwięk (najczęstsze dotknięcia) idą na górę stopki */
      '<div class="wiersz">' +
        '<button class="on" id="stopka-obecnosc">' + IKONY.obecnosc + 'Obecność</button>' +
        '<button id="stopka-czlonkowie">' + IKONY.czlonkowie + 'Członkowie</button>' +
        (S.stan.rola === 'admin' ? '<button id="stopka-raporty">' + IKONY.raporty + 'Raporty</button>' : '') +
        /* r44: dźwięk tapnięcia wł./wył. — pamięta wybór na tym urządzeniu */
        '<button id="stopka-dzwiek" class="stopka-dzwiek' + (S.dzwiek ? '' : ' wylaczony') + '" title="Dźwięk tapnięcia: ' +
          (S.dzwiek ? 'włączony' : 'wyłączony') + '" aria-label="Dźwięk tapnięcia">' + (S.dzwiek ? IKONY.dzwiek : IKONY.cisza) + '</button>' +
        /* r59: tryb nocny/dzienny — ikona = stan bieżący (jak dźwięk r44) */
        '<button id="stopka-temat" class="stopka-temat" title="Tryb nocny: ' +
          (S.temat === 'noc' ? 'włączony' : 'wyłączony') + '" aria-label="Tryb nocny">' + (S.temat === 'noc' ? IKONY.ksiezyc : IKONY.slonce) + '</button>' +
      '</div>' +
      '<p class="wersja">' + esc(S.stan.email) + ' · strona ' + WERSJA_UI + ' · serwer ' + esc(S.stan.wersja || '?') +
        ' · <button class="link-wyloguj" id="stopka-wyloguj" title="Zakończ sesję na tym urządzeniu">Wyloguj</button></p>' +
    '</div>';

  app.innerHTML = html;
  podpinz();
}

function przyciskGrupy(kod, etykieta) {
  return '<button data-grupa="' + esc(kod) + '" class="' + (S.grupa === kod ? 'on' : '') + '">' + esc(etykieta) + '</button>';
}

/* r45: etykieta grupy do paska aktywnego filtra — pełna nazwa z kodem
 * (np. „Sobota rano (GR2)"); sama nazwa, gdy jej nie ma. */
function nazwaGrupy(kod) {
  var n = '';
  (S.stan && S.stan.grupy ? S.stan.grupy : []).forEach(function (g) {
    if (g.kod === kod) n = g.nazwa || '';
  });
  return n ? n + ' (' + kod + ')' : kod;
}

/* r24: modal dodania/edycji grupy. Nowa grupa → dodajGrupe; istniejąca
 * → edytujGrupe (kod nietykalny — odnoszą się do niego uczestnicy).
 * Usuwanie: tylko istniejącej, z potwierdzeniem i liczbą zawodników. */
function modalGrupy(g) {
  var nowa = !g;
  var tlo = document.createElement('div');
  tlo.className = 'tlo-modal';
  tlo.innerHTML =
    '<div class="modal">' +
      '<h2>' + (nowa ? IKONY.dodajGrupe + 'Dodaj grupę' : 'Grupa ' + esc(g.kod)) + '</h2>' +
      (nowa ? '<label>Kod grupy (np. GR1)</label>' +
        '<input id="f-gkod" placeholder="GR1" autocomplete="off" spellcheck="false">' : '') +
      '<label>Nazwa (opcjonalnie)</label>' +
      '<input id="f-gnazwa" placeholder="np. Środa początkujący" value="' + esc(nowa ? '' : (g.nazwa || '')) + '" autocomplete="off">' +
      '<label>Dni treningów (opcjonalnie)</label>' +
      '<input id="f-gdni" placeholder="np. pn, śr, czw" value="' + esc(nowa ? '' : (g.dni || '')) + '" autocomplete="off">' +
      '<div class="przyciski">' +
        (nowa ? '' : '<button class="btn-drugi" id="f-gusun" style="color:var(--blad)">Usuń grupę</button>') +
        '<button class="btn-drugi" id="f-ganuluj">Anuluj</button>' +
        '<button class="btn-glowny" id="f-gzapisz">' + (nowa ? 'Dodaj' : 'Zapisz') + '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(tlo);
  tlo.querySelector('#f-ganuluj').addEventListener('click', function () { tlo.remove(); });

  if (!nowa) {
    tlo.querySelector('#f-gusun').addEventListener('click', function () {
      var ile = S.stan.zawodnicy.filter(function (z) { return z.grupa === g.kod && z.aktywny; }).length;
      if (!confirm('Usunąć grupę ' + g.kod + (g.nazwa ? ' (' + g.nazwa + ')' : '') + '?\n' +
          'Zawodników w tej grupie: ' + ile + '.\n' +
          'Zawodnicy zostają w arkuszu — przydzielisz ich do innej grupy przy edycji.')) return;
      /* r45: stan „Usuwam…" + blokada (jak „Zapisuję…" w modalu członka;
       * r69: forma 1. os. — poprawka językowa Tomka) */
      var btnUsun = tlo.querySelector('#f-gusun');
      var etykietaUsun = btnUsun.textContent;
      btnUsun.disabled = true;
      btnUsun.textContent = 'Usuwam…';
      wywolaj('usunGrupe', { token: TOKEN, kod: g.kod }, function (e, w) {
        if (e || !w.ok) {
          btnUsun.disabled = false;
          btnUsun.textContent = etykietaUsun;
          if (e) alert('Błąd: ' + e.message); else bladModalny(w);
          return;
        }
        tlo.remove();
        if (S.grupa === g.kod) S.grupa = '*';
        // r26: optymistyczne usunięcie lokalne + odświeżenie z potwierdzeniem
        przyjmijStan(w, function (stan) {
          stan.grupy = stan.grupy.filter(function (x) { return x.kod !== g.kod; });
        });
      });
    });
  }

  tlo.querySelector('#f-gzapisz').addEventListener('click', function () {
    var kod = nowa
      ? (tlo.querySelector('#f-gkod').value || '').trim().toUpperCase().replace(/\s+/g, '')
      : g.kod;
    var nazwa = (tlo.querySelector('#f-gnazwa').value || '').trim();
    var dni = (tlo.querySelector('#f-gdni').value || '').trim();
    if (!kod) { alert('Podaj kod grupy (np. GR1).'); return; }
    /* r45: stan „Zapisuję…" (r69: forma 1. os.) + blokada — dialog
     * nie jest „martwy" w trakcie wysyłki; przy błędzie formularz
     * zostaje z danymi */
    var btnGZapisz = tlo.querySelector('#f-gzapisz');
    var etykietaGZapisz = btnGZapisz.textContent;
    btnGZapisz.disabled = true;
    btnGZapisz.textContent = 'Zapisuję…';
    var zakoncz = function (e, w) {
      if (e || !w.ok) {
        btnGZapisz.disabled = false;
        btnGZapisz.textContent = etykietaGZapisz;
        if (e) alert('Błąd zapisu: ' + e.message); else bladModalny(w);
        return;
      }
      tlo.remove();
      // r26: grupa widoczna OD RAZU (optymistycznie), a odświeżenie
      // potwierdza ją z arkusza (retry, gdy odczyt jeszcze nie widzi)
      if (nowa) {
        przyjmijStan(w, function (stan) {
          if (!stan.grupy.some(function (x) { return x.kod === kod; })) {
            stan.grupy.push({ kod: kod, nazwa: nazwa, dni: dni });
            stan.grupy.sort(function (a, b) { return a.kod.localeCompare(b.kod, 'pl'); });
          }
        }, function (serwer) {
          return serwer.grupy.some(function (x) { return x.kod === kod; });
        });
      } else {
        przyjmijStan(w, function (stan) {
          var x = null;
          stan.grupy.forEach(function (g2) { if (g2.kod === kod) x = g2; });
          if (x) { x.nazwa = nazwa; x.dni = dni; }
        }, function (serwer) {
          var x = null;
          serwer.grupy.forEach(function (g2) { if (g2.kod === kod) x = g2; });
          return x ? (x.nazwa === nazwa && x.dni === dni) : false;
        });
      }
    };
    if (nowa) wywolaj('dodajGrupe', { token: TOKEN, kod: kod, nazwa: nazwa, dni: dni }, zakoncz);
    else wywolaj('edytujGrupe', { token: TOKEN, kod: kod, nazwa: nazwa, dni: dni }, zakoncz);
  });
}

function widoczni() {
  var sortImie = S.sortowanie === 'imie';
  var lista = S.stan.zawodnicy.filter(function (z) {
    if (!z.aktywny) return false;
    if (S.grupa !== '*' && z.grupa !== S.grupa) return false;
    if (S.szukane) {
      var sz = S.szukane.toLowerCase();
      if ((z.imie + ' ' + z.nazwisko).toLowerCase().indexOf(sz) === -1) return false;
    }
    return true;
  });
  lista.sort(function (a, b) {
    return sortImie
      ? a.imie.localeCompare(b.imie, 'pl') || a.nazwisko.localeCompare(b.nazwisko, 'pl')
      : a.nazwisko.localeCompare(b.nazwisko, 'pl') || a.imie.localeCompare(b.imie, 'pl');
  });
  return lista;
}

/* r39: MONITOR OBECNOŚCI (pill w topbarze) — „X/Y obecnych", po semantyce
 * właściciela (sprostowanie r38: „tapy liczone po tapnięciu, przesłania
 * po potwierdzeniu; trzy tapy dają -1"):
 *  - LEWA (X, „tapy") = STAN USTAWIONY LOKALNIE, natychmiast: tap w kaflu
 *    → +1 od razu (nawet zanim poleci do serwera), trzecie tapnięcie
 *    (usunięcie) → -1. Liczymy PROJEKCJĘ dnia: prawda arkusza + wpis
 *    w locie + kolejka (ostatnia intencja wygrywa — dokładnie to, co
 *    widzą kafle). Zmiana zdania (zapis→usun w kolejce) X po prostu
 *    odzwierciedla — bez licznika transakcji.
 *  - PRAWA (Y, „przesłane") = POTWIERDZONA PRAWDA ARKUSZA dla dnia:
 *    rusza się TYLKO po ACK (zapis +1, usunięcie spada do faktycznej
 *    liczby przesłanych obecności). Błąd sieci Y nie rusza (wpis czeka
 *    na ponowienie w kolejce).
 *  - Czyli: tap → 1/0, ACK → 1/1, trzy tapy → 0/1, ACK → 0/0.
 *    X=Y i nic w locie/kolejce = pełna synchronizacja.
 *  - Liczone po WSZYSTKICH zawodnikach dnia (nie filtr szukaj/grupy —
 *    to stan dnia, nie widoku; zmiana daty = natychmiast inne liczby).
 * r37 liczyło to samo co lewa liczba (kliknieci()); r38 liczyło
 * transakcje sesji (tapySesja/przeslaneSesja) — skasowane, bo licznik
 * transakcji nie mówi trenerowi, ILU JEST obecnych. */
function monitorPrzesylania() {
  var dzien = (S.stan.obecnosci[S.data] || []);
  var intencje = {};
  if (S.wLocie && S.wLocie.data === S.data) {
    intencje[S.wLocie.id] = S.wLocie.akcja;
  }
  S.kolejka.forEach(function (w) {
    if (w.data === S.data) intencje[w.id] = w.akcja; // FIFO od czoła: ostatnia intencja wygrywa
  });
  var ustawione = 0;
  S.stan.zawodnicy.forEach(function (z) {
    // r42: spójność monitora z listą — liczymy tylko osoby, które W DNIU
    // S.data były już członkami (dolaczyl > S.data = jeszcze nie było
    // ich na sali; kafel ich nie pokazuje, więc i pill ma się zgodzić).
    if (z.aktywny && z.dolaczyl && z.dolaczyl > S.data) return;
    var czy = dzien.indexOf(z.id) !== -1;
    if (intencje[z.id] === 'zapiszObecnosc') czy = true;
    if (intencje[z.id] === 'usunObecnosc') czy = false;
    if (czy) ustawione++;
  });
  return {
    tapy: ustawione,          // stan ustawiony lokalnie (projekcja dnia)
    przeslane: dzien.length,  // potwierdzone przez arkusz (prawda dnia)
    wisi: !!(S.wLocie || S.kolejka.length)
  };
}

/** r39: tekst pill-a: „X/Y" (mobile, ≤640px) / „X/Y obecnych" (desktop).
 * Same cyfry, zero odmiany — liczbę słów („tapy", „przesłanych") CSS
 * by nie skrócił, a właściciel notuje model właśnie jako „1/0", „1/1".
 * Pełne wyjaśnienie w dymku (title). */
function monitorTekst() {
  var m = monitorPrzesylania();
  return czyWaski()
    ? m.tapy + '/' + m.przeslane
    : m.tapy + '/' + m.przeslane + ' obecnych';
}

/** r38: czy viewport wąski (≤640px)? Tej samej granicy używa CSS
 * (media query topbara) — jedna granica, zero rozjazdów. */
function czyWaski() {
  return window.matchMedia('(max-width: 640px)').matches;
}

/* ------------------------------------------------ r40: kafel zawodnika
 * Kafel = imię i nazwisko w DWÓCH wierszach i nic więcej. O stanie informuje
 * WYPEŁNIENIE (jedyny nośnik — patrz .kafel w index.html):
 *   BIAŁY         nieobecny, nic nie czeka          — prawda arkusza
 *   ZIELONY       obecny                            — prawda arkusza
 *   POMARAŃCZOWY  zapis obecności leci albo czeka w kolejce
 *   CZERWONY      usunięcie obecności leci albo czeka w kolejce
 * Od tapnięcia do odpowiedzi serwera kafel pokazuje więc INTENCJĘ
 * („dane się przesyłają"), a po ACK — znowu prawdę arkusza: zielony po
 * zapisie, biały po usunięciu. W S.stan.obecnosci nadal pisze wyłącznie
 * odpowiedź serwera (model pesymistyczny r32 bez zmian).
 * Klasy na kaflu (każda mówi co innego, mogą się łączyć):
 *  - obecny         prawda arkusza (zostaje też pod czekającym usunięciem);
 *  - zapis | usun   intencja tej osoby czeka albo leci (S.wisiace);
 *  - wlocie        intencja właśnie leci: disabled (blokada tapy — tap
 *                   i tak ignoruje tapZawodnika) + pulsująca obwódka;
 *  - synchronizacja intencja czeka w kolejce za inną operacją albo w
 *                   pauzie: kafel KLIKALNY (koalescing czekającego wpisu),
 *                   bez pulsu;
 *  - potwierdz      licznik usuwania uzbrojony (2 z 3 tapów): ciemnoczerwona
 *                   obwódka wewnętrzna; znika po 2 s bez tapa albo 3. tapem.
 *                   Pierwszy tap licznika jest niemy (ustalenie r32);
 *  - blad           świeży błąd operacji (S.bledyKafli): krótki czerwony
 *                   błysk wypełnienia, pod spodem prawda arkusza. Kogo wpisu
 *                   dotyczy — mówi dymek „Ponów" (opisBleduObecnosci).
 * Dwa wiersze: w pierwszym (pogrubionym) KLUCZ SORTOWANIA — po imieniu
 * „Adam" nad „Nowak", po nazwisku „Nowak" nad „Adam"; lista czyta się po
 * słowie, po którym jest ułożona, a szerokość kolumny wyznacza dłuższe
 * z dwóch słów, nie całe „Imię Nazwisko".
 * aria-label niesie stan słowami — kolor nie jest jedyną informacją
 * dla czytników ekranu. */
var BLYK_BLEDU_MS = 800;

function kafelHtml(z) {
  var klucz = z.id + '|' + S.data; // r41: intencje liczone per (zawodnik, dzień)
  var dzien = S.stan.obecnosci[S.data] || [];
  var obecny = dzien.indexOf(z.id) !== -1;
  var tap = S.tapy[klucz];
  var wisi = S.wisiace[klucz]; // 'zapis' | 'usun' — intencja czeka albo leci
  var tenWLocie = !!(S.wLocie && S.wLocie.id === z.id && S.wLocie.data === S.data);
  var uzbrojony = !!(tap && tap.n >= 2);
  var bladNiedawno = !!(S.bledyKafli[klucz] && Date.now() - S.bledyKafli[klucz] < BLYK_BLEDU_MS);

  var klasy = 'kafel';
  if (obecny) klasy += ' obecny';
  if (wisi === 'zapis') klasy += ' zapis';
  else if (wisi === 'usun') klasy += ' usun';
  if (tenWLocie) klasy += ' wlocie';
  else if (wisi) klasy += ' synchronizacja';
  if (uzbrojony) klasy += ' potwierdz';
  if (bladNiedawno) klasy += ' blad';

  var poNazwisku = S.sortowanie === 'nazwisko';
  var wiersz1 = poNazwisku ? z.nazwisko : z.imie;
  var wiersz2 = poNazwisku ? z.imie : z.nazwisko;
  var stan = wisi === 'zapis' ? 'zapis obecności w toku'
    : wisi === 'usun' ? 'usuwanie obecności w toku'
    : uzbrojony ? 'jeszcze jedno tapnięcie usunie obecność'
    : obecny ? 'obecny' : 'nieobecny';

  return '<button class="' + klasy + '" data-id="' + esc(z.id) + '"' +
    ' aria-label="' + esc(wiersz1 + ' ' + wiersz2 + ', ' + stan) + '"' +
    ' title="Przytrzymaj, aby edytować dane"' +
    (tenWLocie ? ' disabled' : '') + '>' +
    '<span class="nazwa"><b>' + esc(wiersz1) + '</b><span>' + esc(wiersz2) + '</span></span>' +
    '</button>';
}

/* r40: treść dymku „Ponów" po błędzie operacji OBECNOŚCI. Kafel wraca do
 * prawdy arkusza (biały/zielony) i po BLYK_BLEDU_MS znika ślad po błędzie
 * — więc to dymek musi powiedzieć, KOJEGO zawodnika i KTÓREJ operacji
 * dotyczy. komunikat = opis z wywolaj (sieć) albo z odpowiedzi serwera. */
function opisBleduObecnosci(wpis, komunikat) {
  var kto = '';
  if (S.stan && S.stan.zawodnicy) {
    S.stan.zawodnicy.forEach(function (z) { if (z.id === wpis.id) kto = z.imie + ' ' + z.nazwisko; });
  }
  return (kto ? kto + ' — ' : '') +
    (wpis.akcja === 'usunObecnosc' ? 'usuwanie obecności' : 'zapis obecności') +
    ': ' + komunikat;
}

/* r40: dymek to SNACKBAR przypięty do dołu ekranu (CSS .ponow) — widać go
 * niezależnie od tego, jak daleko lista jest przewinięta (do v0.5 był
 * ostatnim wierszem siatki, czyli przy długiej liście poniżej ekranu).
 * r46: stopka leży na końcu strony (nie jest przyklejona), więc dymek
 * ma stały odstęp od dolnej krawędzi ekranu. */
function dymekBledu() {
  return '<div class="ponow" style="bottom:16px">' +
    '<span>Ostatnia operacja nie powiodła się: ' + esc(S.bladAkcji) + '</span>' +
    '<button onclick="sprobujPonownie()">Ponów</button></div>';
}

/* tap w kafel — r32: model pesymistyczny („stany przycisku", ustalone
 * w rundzie 32). JEDNO TAPNIĘCIE = JEDNA pełna transakcja z potwierdzeniem
 * arkusza; kolejna transakcja tej samej osoby W TYM SAMYM DNIU (r41)
 * startuje dopiero po rozliczeniu poprzedniej. NIEOBECNY: 1 tap → zapis
 * → (blokada w locie) → zielony po potwierdzeniu. OBECNY: tapy 1/3 i 2/3
 * to licznik LOKALNY (serwer nie ma czego zapisywać dla licznika — zero
 * zbędnych rund), tap 3/3 → usunięcie → (blokada) → powrót do NIEOBECNY
 * (stan początkowy, pełny cykl). Szybkie stuk-stuk-stuk na nieobecnym da
 * JEDEN zapis (dwa pozostałe tapy zignorowane w blokadzie) — dokładnie
 * zamierzone. Kafel czekający w KOLEJCE (pauza sesji/arkusza, wpisy
 * niewysłane) pozostaje klikalny: zmiana zdania offline = koalescing
 * czekającego wpisu TEGO DNIA (jedno żądanie zamiast dwóch). */
/* r44: delikatny dźwięk potwierdzenia tapnięcia (prośba Tomka). Web Audio,
 * dźwięk SYNTETYCZNY (zero plików do pobierania): krótki tik ~70 ms,
 * wyższy przy zapisie (660→825 Hz), niższy przy usuwaniu (330→264 Hz),
 * najcichszy przy taponach licznika 1/3 i 2/3. Brak AudioContext (stare
 * przeglądarki, headless) = cisza, NIGDY błąd — cały dźwięk w try/catch.
 * Wyciszenie: przełącznik 🔊/🔇 w stopce (obok trybów).
 *
 * r45 (zgłoszenie Tomka: „dźwięk nie zawsze jest aktywowany tapnięciem
 * na telefonie — pamiętaj Android/iPhone"): przeglądarki mobilne
 * startują kontekst audio WSTRZYMYWANYM (polityka autoplay) i resume()
 * wraca ASYNCHRONICZNIE — w r44 ton był planowany NATYCHMIAST po
 * resume(), czyli na wstrzymanym zegarze → grał „nie zawsze". Teraz:
 *  1) ODBLOKOWANIE przy PIERWSZYM geście na stronie (pointerdown/
 *     touchend/click — wystarczy klik „Zaloguj się"): resume + cichy
 *     1-próbkowy bufor (kanoniczny trik iOS — bez tego pierwszy
 *     dźwięk potrafi być niemy mimo „poprawnego" kodu);
 *  2) ton planujemy DOPIERO PO wznowieniu (resume().then(graj)) —
 *     zegar wtedy już tyka. Telefon potrafi też wstrzymać DZIAŁAJĄCY
 *     kontekst (blokada ekranu) — obsługa ta sama.
 * Kontekst trzymamy do końca życia strony (każde ładowanie = świeże
 * odblokowanie). Uwaga sprzętowa: iPhone z przełącznikiem dzwonka
 * w pozycji cichej nie zagra — tego kod nie obejdzie.
 *
 * r46 (zgłoszenie Tomka po v0.6.5: „dźwięk ciągle nie zawsze renderuje
 * się przy każdym tapnięciu i jest ZBYT CICHY"):
 *  1) GŁOŚNIEJ: szczyt gain 0.05 (~-26 dB — szept) → 0.4 (zapis/usunięcie)
 *     i 0.22 (tapy licznika), ton lekko dłuższy (~90 ms) — na głośniku
 *     telefonu 0.05 było niemal niesłyszalne;
 *  2) stan iOS „interrupted" (system przejął audio: telefon, melodii,
 *     asystent) = kontekst MARTWY i resume() go NIE obudzi — budujemy
 *     NOWY kontekst w geście tapnięcia (audioZywy: close + świeży).
 *     To druga przyczyna „nie zawsze": po przerwaniu grała cisza
 *     do przeładowania strony. */
var AUDIO_CTX = null;
function audioKontekst() {
  if (!AUDIO_CTX) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      AUDIO_CTX = new AC();
    } catch (ign) { AUDIO_CTX = null; }
  }
  return AUDIO_CTX;
}
/* r46: kontekst do grania — po 'interrupted' (iOS przerwał audio)
 * martwy kontekst jest zamykany i budowany świeży; zwraca null, gdy
 * w ogóle nie ma AudioContext. */
function audioZywy() {
  var ctx = audioKontekst();
  if (!ctx) return null;
  if (ctx.state === 'interrupted') {
    try { if (ctx.close) ctx.close(); } catch (ign) { }
    AUDIO_CTX = null;
    ctx = audioKontekst();
  }
  return ctx;
}
function dzwiekTapniecia(rodzaj) {
  if (!S.dzwiek) return;
  try {
    var ctx = audioZywy();
    if (!ctx) return;
    var graj = function () {
      /* r48 (zgłoszenie Tomka po v0.6.6: „dźwięk ciągle jest zbyt cichy.
       * nie wiem czy podczas kasowania obecności słychać trzy tapy"):
       *  - TRIANGLE zamiast sine — harmoniczne sprawiają, że tik brzmi
       *    wyraźnie GŁOŚNIEJ przy tym samym wzmocnieniu (czysty sine
       *    był przyczyną połowy „cichości");
       *  - częstotliwości 523–1100 Hz — głośnik telefonu praktycznie
       *    nie odtwarza poniżej ~500 Hz, a usuwanie opadało do 264 Hz
       *    (= niesłyszalne); tiki licznika też idą w górę;
       *  - tapy 1/3 i 2/3 KASOWANIA dostają wyraźne, różne dźwięki:
       *    1/3 pojedynczy tik, 2/3 PODWÓJNY tik („jeszcze jeden tap
       *    do usunięcia"), 3/3 opadający tik — cały cykl słychać;
       *  - głośniej: szczyt 0.7 (zapis/usunięcie) i 0.55 (licznik);
       *    dotąd 0.4/0.22 nie wystarczało na sali.
       * Ton planujemy na zegarze audio (opoznienie w ton) — bez setTimeout. */
      var ton = function (f0, f1, szczyt, trwanie, opoznienie) {
        var op = opoznienie || 0;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        var t = ctx.currentTime + op;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f1, t + trwanie * 0.8);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(szczyt, t + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, t + trwanie);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + trwanie + 0.02);
      };
      if (rodzaj === 'zapis') ton(880, 1100, 0.7, 0.11);        // jasny tik W GÓRĘ
      else if (rodzaj === 'licznik1') ton(660, 730, 0.55, 0.1); // 1/3: pojedynczy
      else if (rodzaj === 'licznik2') {                          // 2/3: PODWÓJNY
        ton(660, 730, 0.55, 0.09);
        ton(660, 730, 0.55, 0.09, 0.13);
      }
      else if (rodzaj === 'usun') ton(784, 523, 0.7, 0.15);      // 3/3: tik W DÓŁ
      else ton(660, 730, 0.5, 0.1);                              // nieznany: neutralny
    };
    if (ctx.state !== 'running' && ctx.resume) {
      ctx.resume().then(graj, function () { });  // r45: dopiero PO wznowieniu
    } else {
      graj();
    }
  } catch (ign) { /* cisza — dźwięk nie ma prawa zepsuć tapnięcia */ }
}
/* r45: odblokowanie audio na telefonach — wystarczy PIERWSZA interakcja
 * na stronie (klik „Zaloguj się" jest gestem). Idempotentne i ciche;
 * nie robi nic przy wyciszonym dźwięku (🔇) ani bez AudioContext.
 * r46: też podmienia kontekst po 'interrupted' (audioZywy). */
function odblokujAudio() {
  if (!S.dzwiek) return;
  try {
    var ctx = audioZywy();
    if (!ctx) return;
    if (ctx.state !== 'running' && ctx.resume) ctx.resume();
    if (ctx.createBuffer && ctx.createBufferSource) {
      var zrodlo = ctx.createBufferSource();   // cichy bufor = unlock iOS
      zrodlo.buffer = ctx.createBuffer(1, 1, 22050);
      zrodlo.connect(ctx.destination);
      zrodlo.start(0);
    }
  } catch (ign) { /* cisza */ }
}

/* r44: zapamiętany wybór dźwięku (localStorage, jak sesja) — czytany raz
 * przy starcie; zapisuje przełącznik 🔊/🔇 w stopce (obok trybów). */
function initDzwieku() {
  try { S.dzwiek = localStorage.getItem('dzwiekTapniecia') !== 'wyl'; } catch (ign) { }
}
function przelaczDzwiek() {
  S.dzwiek = !S.dzwiek;
  try { localStorage.setItem('dzwiekTapniecia', S.dzwiek ? 'wl' : 'wyl'); } catch (ign) { }
  if (S.dzwiek) dzwiekTapniecia('zapis'); // własne potwierdzenie nowego stanu
  renderuj();
}

/* r59 (prośba Tomka): tryb nocny/dzienny — projekt r57 w wersji PIERWOTNEJ
 * (sprzed audytu kolorów r58, odrzuconego przez właściciela). Jeden atrybut
 * data-temat na <html> przełącza ZBIÓR zmiennych CSS (index.html) — bez
 * przeładowania, layout nietknięty, topbar zostaje klubowy także nocą.
 * Wybór pamięta localStorage (jak dźwięk r44); przy pierwszej wizycie —
 * NOC (domyślny tryb ciemny, r60; do r59 pytaliśmy prefers-color-scheme). Pasek przeglądarki (meta
 * theme-color) ciemnieje razem ze stroną. Skrypt inline w <head>
 * index.html ustawia atrybut PRZED pierwszym malowaniem (bez białego
 * mignięcia) — initMotywu tu powtarza tę samą logikę dla S.temat. */
function ustawMotyw(t) {
  S.temat = t;
  document.documentElement.setAttribute('data-temat', t);
  var m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', t === 'noc' ? '#0F1626' : '#0057B8');
}
function initMotywu() {
  var t = '';
  try { t = localStorage.getItem('trybNocny'); } catch (ign) { }
  // r60: brak zapisanego wyboru → NOC (prośba właściciela); system
  // (prefers-color-scheme) przestaje być konsultowany — noc jest domyślna.
  if (t !== 'noc' && t !== 'dzien') t = 'noc';
  ustawMotyw(t);
}
function przelaczMotyw() {
  ustawMotyw(S.temat === 'noc' ? 'dzien' : 'noc');
  try { localStorage.setItem('trybNocny', S.temat); } catch (ign) { }
  renderuj();
}

function tapZawodnika(z) {
  // r43: północ od ostatniego rysunku (okno przed tickiem automatu — na
  // telefonie z uśpioną kartą bywa długie): najpierw przerysowujemy, żeby
  // trener zobaczył pomarańczową datę i baner „zapisy trafiają na 28.11",
  // a dopiero tap leci — pod DZIEŃ Z POLA (to, co widać, jest umową).
  S.ostatniTap = Date.now();
  if (S.dzienRenderu !== lokalnaData(new Date())) renderuj();
  var klucz = z.id + '|' + S.data; // r41: intencje per (zawodnik, dzień)
  var dzien = S.stan.obecnosci[S.data] || [];

  // r32: BLOKADA LOGICZNA — wpis tej osoby W LOCIE → tap ignorowany.
  // r41: tylko gdy leci wpis TEGO DNIA (w locie jest {id, akcja, data}).
  // Wpis innego dnia nie blokuje kafla w dniu przeglądanym — poniżej
  // brany jest pod uwagę wyłącznie przy liczeniu kolejki.
  // To zabezpieczenie w samej obsłudze zdarzenia (disabled w HTML to
  // tylko prezentacja: zdarzenia potrafią przyjść z klawiatury czy z
  // podwójnego triggera touch+click). Inne kafle nie są blokowane.
  if (S.wLocie && S.wLocie.id === z.id && S.wLocie.data === S.data) return;

  // r32: SEMANTYKA tapnięcia liczy się z czekającą intencją (projekcja
  // stanu po drenażu kolejki) — tak samo jak kolor kafla od r40:
  // „obecny + czekający usun" ma się tapnąć jak NIEOBECNY (tap = zapis
  // = odwołanie usunięcia), bo gdyby kolejka padła z sieci, intencją
  // użytkownika było jego usunięcie i zmiana zdania musi to odwrócić.
  // Bez tego nie dałoby się anulować czekającego usun (3 tapy znów
  // zakolejkowałyby usun zamiast przywrócić zapis).
  // r41: projekcja liczy intencję TEGO DNIA — czekające wpisy innych
  // dni (np. z pauzy sieci) nie zmieniają znaczenia tapu w dniu widocznym.
  var wKolejce = null;
  S.kolejka.forEach(function (w) { if (w.id === z.id && w.data === S.data) wKolejce = w; });
  var efektywnieObecny = dzien.indexOf(z.id) !== -1;
  if (wKolejce) efektywnieObecny = (wKolejce.akcja === 'zapiszObecnosc');

  if (!efektywnieObecny) {
    // nieobecny (po drenażu) → zapis; r32: BEZ zmiany lokalnego
    // obecnosci — kafel robi się pomarańczowy od razu (kolor intencji),
    // zielony dopiero z odpowiedzi serwera
    zakolejkuj(z.id, 'zapiszObecnosc');
    dzwiekTapniecia('zapis');   // r44: delikatny tik potwierdzenia
    renderuj();
    wysylaKolejke();
    return;
  }

  // obecny (potwierdzony albo z czekającym zapisem) → licznik do 3;
  // r41: licznik żyje w ramach DNIA (klucz 'id|data') — trener może
  // odhaczać kilka dni pod rząd, nie czekając, aż w locie rozliczy się
  // wpisy dnia poprzedniego.
  var tap = S.tapy[klucz] || { n: 0, t: 0 };
  tap.n += 1;
  tap.t = Date.now();
  S.tapy[klucz] = tap;
  if (S.timery[klucz]) clearTimeout(S.timery[klucz]);
  if (tap.n < 3) {
    S.timery[klucz] = setTimeout(function () {
      delete S.tapy[klucz];
      delete S.timery[klucz];
      renderuj();
    }, 2000);
    dzwiekTapniecia('licznik' + tap.n);   // r48: 1/3 pojedynczy tik, 2/3 PODWÓJNY — cykl kasowania słychać
    renderuj();
    return;
  }

  // 3 tapy → usuń; r32: bez optymistycznego splice — w S.stan zawodnik
  // jest obecny do potwierdzenia usunięcia z arkusza (kafel w tym czasie
  // czerwony)
  delete S.tapy[klucz];
  clearTimeout(S.timery[klucz]);
  delete S.timery[klucz];
  zakolejkuj(z.id, 'usunObecnosc');
  dzwiekTapniecia('usun');        // r44: niższy tik potwierdzenia usunięcia
  renderuj();
  wysylaKolejke();
}

/* ------------------------------------------------ r30: kolejka FIFO obecności */

/* Koalescing per (zawodnik, dzień): nowa intencja tej samej osoby
 * W TYM SAMYM DNIU zastępuje jej niewysłany wpis (ostatnia intencja
 * wygrywa — po co wysyłać zapis, który zaraz trzeba cofać usunięciem).
 * r41: wpis z INNEGO dnia jest odrębną intencją i NIE jest dotykany —
 * do v0.6.0 dopasowanie szło po samym id, więc tapy w dniu B nadpisywały
 * czekający wpis dnia A (w arkuszu dnia A tej osoby nie było i nic
 * o tym nie mówiło; patrz repro r40_repro_data_w_kolejce.py). Wpisu
 * W LOCIE nie da się wycofać, ale też nie ma czego zmieniać: kafel tej
 * osoby w tym dniu jest zablokowany do czasu rozliczenia (tapZawodnika
 * ignoruje tap), więc drugi wpis tej samej pary nigdy nie trafia do
 * kolejki obok pierwszego.
 * r31: wpis wie, pod jaką datą tapnięto (S.data z chwili tapnięcia),
 * a zmiana jest od razu w localStorage. */
function zakolejkuj(id, akcja) {
  var podmieniony = false;
  for (var i = 0; i < S.kolejka.length; i++) {
    if (S.kolejka[i].id === id && S.kolejka[i].data === S.data) { // r41: para (id, data)
      S.kolejka[i].akcja = akcja;
      podmieniony = true;
      break;
    }
  }
  if (!podmieniony) S.kolejka.push({ id: id, akcja: akcja, data: S.data });
  /* r39: monitor liczy się ze stanu (monitorPrzesylania) — tu nic nie
   * naliczamy; lewa liczba X odzwierciedla kolejkę przez projekcję. */
  zapiszKolejke();
  /* r33: mapa kafli czekających od RAZU — kolor czekającej intencji
   * rysuje się w tym samym ticku co tapnięcie (renderuj zaraz po
   * zakolejkuj w tapZawodnika), nawet gdy inny wpis jest W LOCIE (pętla
   * wysyłki wtedy wychodzi wcześnie i do v0.4.0 nie syncowała mapy —
   * kafel drugiej osoby był „niemy" aż do rozliczenia pierwszej). */
  zsynchronizujWisiace();
}

/* Utrzymuje S.wisiace zgodne z kolejką+wLocie: { 'id|data': 'zapis'|'usun' }.
 * To z tej mapy kafelHtml bierze kolor intencji (wypełnienie kafla);
 * informację „leci czy czeka" daje osobno S.wLocie (klasa .wlocie).
 * r41: klucz to PARA (zawodnik, dzień) — kafel w przeglądanym dniu
 * koloruje wyłącznie intencja TEGO dnia; wpisy innych dni (wiszące
 * w pauzie sieci) czekają na swój dzień i nikogo tu nie kolorują.
 * r33: syncuje ją też zakolejkuj() — kolor nowego wpisu pojawia się
 * w TYM SAMYM ticku co tapnięcie, nawet gdy inny wpis jest w locie
 * (do v0.4.0 robiła to tylko pętla wysyłki, która przy wpisie w locie
 * wychodziła wcześnie → kafel drugiej osoby był „niemy" aż do
 * rozliczenia pierwszego — objaw zgłoszony przez właściciela w r33). */
function zsynchronizujWisiace() {
  S.wisiace = {};
  if (S.wLocie) S.wisiace[S.wLocie.id + '|' + S.wLocie.data] =
    S.wLocie.akcja === 'usunObecnosc' ? 'usun' : 'zapis';
  S.kolejka.forEach(function (wpis) {
    var klucz = wpis.id + '|' + wpis.data;
    if (!S.wisiace[klucz]) {
      S.wisiace[klucz] = wpis.akcja === 'usunObecnosc' ? 'usun' : 'zapis';
    }
  });
  // r31: wisi nakładka „Sesja wygasła"? odświeżamy licznik oczekujących
  // (user może doklikiwać kolejne osoby podczas pauzy — niech widzi, że rośnie)
  var nakladka = document.getElementById('nakladka-wygasla');
  if (nakladka) odswiezLicznikNakladki(nakladka);
}

/* r32: timeout jednej operacji obecności. Realne wykonanie Apps Script
 * (lock + weryfikacja tokena z cache + skan 300 + zapis) to 1–3 s;
 * wiszące połączenie (TCP bez odpowiedzi, aplikacja uśpiona) nie może
 * blokować kafla na zawsze. Po upływie traktujemy operację jak błąd
 * POŁĄCZENIA (nie wiemy, czy serwer zapisał): wpis wraca do kolejki,
 * kafel wraca do prawdy arkusza, pętla ponawia (zapisy idempotentne —
 * dedup backendu pochłonie duplikat, gdyby pierwsze jednak doszło).
 * Timer jest czyszczony przy KAŻDYM rozliczeniu odpowiedzi. */
var TIMEOUT_W_LOCIE = 12000; // ms

/** r43: czy „stan dnia" z odpowiedzi zawiera kogoś, kogo NIE ma w dokładnym
 * dniu z mapy (zbudujStan) tej samej odpowiedzi? Tak = serwer w stylu
 * v0.2.8, który pakuje do stanDnia cały miesiąc (duchy). Poprawny serwer
 * (v0.2.9+) daje identyczne zbiory — testy kontraktowe E2E sekcja W. */
function stanDniaZDuchami(stanDnia, dzienZMapy) {
  for (var i = 0; i < stanDnia.length; i++) {
    if (dzienZMapy.indexOf(stanDnia[i]) === -1) return true;
  }
  return false;
}

/** r43 (granica miesiąca): dzień pusty + efekt TEJ operacji. Punktem
 * odniesienia dla stanDnia, gdy mapa odpowiedzi nie ma klucza dnia:
 * pusty dzień po usunięciu (każdy serwer) albo dzień z innego miesiąca
 * niż bieżący serwera (v0.2.6–v0.2.8 odsyłały tylko bieżący miesiąc,
 * a stanDnia = cały miesiąc → 14 duchów po jednym tapie). Zapis w odpowiedzi
 * SUKCES potwierdza, że ta osoba jest w arkuszu pod tym dniem. */
function dzienZOperacji(dzien, wpis) {
  var out = dzien.slice();
  var i = out.indexOf(wpis.id);
  if (wpis.akcja === 'zapiszObecnosc') {
    if (i === -1) out.push(wpis.id);
  } else if (i !== -1) {
    out.splice(i, 1);
  }
  return out;
}

/* Pętla wysyłania: jedna operacja w locie, reszta czeka. Wywoływana po
 * każdej zmianie kolejki i po rozliczeniu odpowiedzi. r31: pauza
 * (S.pauza = 'sesja' po BLAD_TOKENA, 'arkusz' po ARKUSZ_BRAK) wstrzymuje
 * PĘTLĘ WYSYŁKI, ale nie obsługę UI — tapnięcia podczas pauzy dokładają
 * się do kolejki (kolory czekających intencji + licznik nakładki żyją
 * przez zsynchronizujWisiace z zakolejkuj). r32: dodatkowo timer
 * TIMEOUT_W_LOCIE — brak odpowiedzi w 12 s = rozliczenie jak błąd sieci
 * (wpis wraca do kolejki; F5 wtedy zostawia wpis w Locie poza kolejką =
 * stan z arkusza). */
function wysylaKolejke() {
  // pauza: nic nie wysyłamy — czekamy na logowanie / powrót arkusza
  // (odswiezStan zdjąwszy pauzę woła nas ponownie). Kolory czekających
  // intencji narysował już tapZawodnika (zakolejkuj synchronizuje S.wisiace).
  if (S.pauza) return;
  if (S.wLocie || !S.kolejka.length) return;
  var wpis = S.kolejka.shift();
  S.wLocie = wpis;
  zsynchronizujWisiace();
  renderuj(); // kafel tej osoby: kolor intencji + puls obwódki, disabled
  var dataWyslania = wpis.data || S.data; // r31: data z CHWILI TAPNIĘCIA
  var rozliczone = false;
  var timer = setTimeout(function () {
    if (rozliczone) return;
    rozliczone = true;
    // TIMEOUT: nie wiemy, czy serwer zapisał — jak błąd sieci, ale
    // CICHE: wpis wraca na czoło kolejki (dedup chroni przed duplikatem),
    // kafel wraca do koloru czekającej intencji (bez pulsu), pętla sama
    // ponawia po chwili. Dymek „Ponów" pojawi się dopiero, gdy ponowienie
    // PADNIE z błędem sieci (wtedy to już prawdziwy błąd do pokazania).
    S.wLocie = null;
    S.kolejka.unshift(wpis);
    zapiszKolejke();
    zsynchronizujWisiace();
    renderuj();
    setTimeout(wysylaKolejke, 800); // krótka pauza przed ponowieniem
  }, TIMEOUT_W_LOCIE);
  wywolaj(wpis.akcja, { token: TOKEN, id: wpis.id, data: dataWyslania }, function (e, w) {
    if (rozliczone) return; // timeout nas ubiegł — ta odpowiedź jest martwa
    rozliczone = true;
    clearTimeout(timer);
    S.wLocie = null;

    // r31: sesja wygasła W TRAKCIE kolejki → NIE wylogowujemy i NIE
    // czyścimy. Backend waliduje token PRZED wykonaniem akcji, więc ta
    // operacja na pewno się nie wykonała; wraca na czoło kolejki
    // (kolejność tapnięć), wysyłka dostaje pauzę, nad listą pojawia się
    // nakładka „Sesja wygasła" z przyciskiem Google. Po ponownym
    // zalogowaniu kolejka sama się drenuje (zapisy idempotentne —
    // nawet gdyby wpis „w locie" dotarł, duplikatu nie będzie).
    var blad = e ? '_polaczenie' : (w && w.blad);
    if (blad === 'BLAD_TOKENA') {
      S.kolejka.unshift(wpis);
      zapiszKolejke();
      zsynchronizujWisiace();
      wyczyscSesje();
      S.pauza = 'sesja';
      renderuj(); // lista z kolorami czekających intencji POD nakładką
      pokazNakladkeWygaslaSesje();
      return;
    }
    if (blad === 'ARKUSZ_BRAK') {
      // r31: arkusz chwilowo niedostępny → pauza (akcja się nie wykonała);
      // gdy arkusz wróci, dajStan sukcesem zdejmie pauzę i drenuje kolejkę.
      S.kolejka.unshift(wpis);
      zapiszKolejke();
      zsynchronizujWisiace();
      S.pauza = 'arkusz';
      obsluzBlad(e, w);
      return;
    }
    if (blad === 'BRAK_DOSTEPU') {
      // zdjęto z białej listy — konto nie może mutować arkusza; intencje
      // nie mają prawa lecieć dalej (każde żądanie = odmowa w kółko)
      S.kolejka = [];
      zapiszKolejke();
      zsynchronizujWisiace();
      obsluzBlad(e, w);
      return;
    }

    // błąd POŁĄCZENIA (sieć padła): nie wiemy, czy serwer zapisał.
    // r32: kafel wraca do prawdy arkusza (nie było optymizmu do cofania),
    // dymek „Ponów" z nazwiskiem, kolejka leci dalej. r31: wpis jest
    // rozliczony (widoczne dla usera) → LS musi się zgodzić z pamięcią;
    // jedyny świadomy „zaleg" w LS to wpis W LOCIE (patrz shift wyżej —
    // bez zapisu po zdjęciu z kolejki: F5 w locie = ponowienie).
    if (e) {
      domknijKafelPoBledzie(wpis);
      zapiszKolejke();
      S.bladAkcji = opisBleduObecnosci(wpis, e.message);
      zsynchronizujWisiace();
      renderuj();
      wysylaKolejke();
      return;
    }

    if (!w.ok) {
      // błąd biznesowy tej operacji: kafel do prawdy arkusza + dymek;
      // reszta leci.
      domknijKafelPoBledzie(wpis);
      zapiszKolejke(); // r31: jw. — rozliczony wpis znika i z LS
      S.bladAkcji = opisBleduObecnosci(wpis, (w && w.opis) || w.blad || 'Nieznany błąd');
      zsynchronizujWisiace();
      renderuj();
      wysylaKolejke();
      return;
    }

    // SUKCES: r32 — uproszczony merge. Serwer v0.2.6+ dokleja stan SPÓJNY
    // z tą operacją; obecności dnia podstawiamy WPROST z odpowiedzi
    // (prawda arkusza). Koniec z nakładaniem czekających intencji na
    // odpowiedź — kafel po ACK pokazuje właśnie tę prawdę (zielony po
    // zapisie, biały po usunięciu), a intencje czekające w kolejce drenują
    // się po kolei i kafla każdej z nich koloruje jej własna odpowiedź.
    // Ktoś inny mógł zapisać się w międzyczasie — jego wpis z odpowiedzi
    // zostaje.
    // r35: DWIE drogi przeniesienia dnia i obie z || [] na puste:
    //  a) stanDnia (v0.2.8+) — { data, obecnosci: [...] } z kluczem
    //     GWARANTOWANYM: pusty dzień = [], nie brak klucza. To naprawia
    //     zgłoszenie r35 („po serii usunięć ostatni przycisk zostaje
    //     obecny"): w v0.2.7 zbudujStan budował mapę dni z wierszy, więc
    //     gdy usunięcie OPRÓŻNIŁO dzień, klucz znikał z w.stan → poniższy
    //     warunek był fałszywy → kafel ostatniej osoby zostawał zielony.
    //  b) w.stan (v0.2.6–v0.2.7, przejściowo) — MERGOWALIŚMY tylko gdy
    //     klucz istniał; teraz: klucz w odpowiedzi istnieje → bierzemy;
    //     klucza brak, ALE w.stan w ogóle niesie obecnosci → dzień jest
    //     PUSTY w arkuszu (serwer widziałby wpis, gdyby istniał) → [].
    //     Bez wyjątku merge — prawda arkusza zawsze trafia do UI.
    var padlStarySerwer = false;
    var dzienZOdpowiedzi = null;
    // r43: dzień z MAPY tej samej odpowiedzi (zbudujStan liczy dni
    // poprawnie w każdej wersji od v0.2.6). Jest naszą kontrolą prawdy
    // dla stanDnia: serwer v0.2.8 pakuje do stanDnia cały miesiąc.
    var dzienZMapy = (w && w.stan && w.stan.obecnosci && !w.stan.brakDostepu &&
        Array.isArray(w.stan.obecnosci[dataWyslania])) ? w.stan.obecnosci[dataWyslania] : null;
    if (w && w.stanDnia && w.stanDnia.data === dataWyslania &&
        Array.isArray(w.stanDnia.obecnosci)) {
      dzienZOdpowiedzi = w.stanDnia.obecnosci;          // v0.2.8+: zawsze, pusty czy pełny
      // r43: punkt odniesienia = dokładny dzień z mapy tej samej odpowiedzi.
      // Mapa nie ma klucza tego dnia, gdy dzień jest pusty po usunięciu
      // (każdy serwer) ALBO gdy to dzień z innego miesiąca niż bieżący
      // serwera (v0.2.6–v0.2.8 odsyłały tylko bieżący miesiąc — wtedy
      // stanDnia to cały miesiąc i nie ma się z czym porównać; repro
      // r43 „granica miesiąca": 14 duchów po jednym tapie). W obu
      // przypadkach odniesieniem jest dzień pusty + efekt tej operacji.
      var referencja = dzienZMapy ? dzienZMapy.slice() : dzienZOperacji([], wpis);
      if (stanDniaZDuchami(dzienZOdpowiedzi, referencja)) {
        // ktoś w stanDnia, kogo nie ma w tym dniu w arkuszu → duch z
        // innego dnia (serwer v0.2.8). Wygrywa odniesienie.
        dzienZOdpowiedzi = referencja;
        if (!S.serwerZDuchami) { S.serwerZDuchami = true; }   // banerSerwera przy renderuj
      } else if (S.serwerZDuchami && (dzienZMapy ||
          (w.stan && w.stan.wersja && porownajWersje(w.stan.wersja, 'v0.2.9') >= 0))) {
        // właściciel wdrożył v0.2.9 w międzyczasie: odpowiedź znów spójna
        // → baner serwera znika bez przeładowania strony. Mapa dnia
        // (każdy serwer) albo wersja ≥ v0.2.9 (dzień opróżniony klucza
        // w mapie nie ma); na starym serwerze pusty stanDnia po usunięciu
        // NIE jest dowodem naprawy — flaga zostaje.
        S.serwerZDuchami = false;
      }
    } else if (w && w.stan && w.stan.obecnosci && !w.stan.brakDostepu) {
      dzienZOdpowiedzi = dzienZMapy || []; // v0.2.6–7: pusty klucz = []
    } else {
      // serwer starszy niż v0.2.6 (bez stanu w odpowiedzi): kafel NIE
      // robi się zielony lokalnie (model pesymistyczny) — prawdę arkusza
      // dowiezie dajStan po zakończeniu drenażu (patrz niżej; per-
      // operacyjny dajStan w środku pętli mieszałby się z wysyłką)
      padlStarySerwer = true;
    }
    if (dzienZOdpowiedzi) {
      S.stan.obecnosci[dataWyslania] = dzienZOdpowiedzi;
    }
    /* r39: prawa liczba monitora („przesłane") = stanDnia z tej odpowiedzi
     * — spada do FAKTYCZNEJ liczby przesłanych obecności, nie +1/-1.
     * Nic nie naliczamy; renderuj() przeliczy pill ze stanu. */
    zapiszKolejke(); // r31: kolejka się skróciła — trzymamy localStorage w zgodzie
    zsynchronizujWisiace();
    renderuj();
    if (!S.kolejka.length && padlStarySerwer) {
      // drenaż zakończony, a ostatnia odpowiedź nie niosła stanu →
      // jeden dajStan domyka kolory kafli (rare: serwer < v0.2.6)
      odswiezStan();
    } else {
      wysylaKolejke(); // następna operacja z kolejki
    }
    // r36: kolejka się wyprostowała, a wisi baner „dostępna nowa wersja"
    // (właściciel widział go godzinami, bo nikt nie klikał) → skoro nie
    // ma już nic do stracenia, przeładowujemy sami — apka ZAWSZE
    // najnowsza, bez czekania na człowieka
    if (!S.kolejka.length && !S.wLocie && !S.pauza && S.dostepnaWersja) {
      przeladujStrone();
    }
  });
}

/* r32: po błędzie operacji czyścimy licznik tapów i znacznik błędu
 * kafla — kafel wraca do PRAWDY ARKUSZA (S.stan.obecnosci), którą
 * ustawia wyłącznie odpowiedź serwera. W optymistycznym v0.3.0 trzeba
 * było tu odwracać lokalne znaczenie (cofnijOptymizm) — teraz stan
 * lokalny nigdy nie odjeżdża od arkusza, więc wystarcza domknięcie
 * UI: krótki czerwony błysk wypełnienia (klasa .blad, wygasa sam po
 * BLYK_BLEDU_MS), zdjęcie licznika, dymek (ustawia wywołujący).
 * r41: klucz map = 'id|data' z ROZLICZANEGO WPISU (błąd dotyczy
 * operacji konkretnego dnia — licznik dnia bieżącego zostaje). */
function domknijKafelPoBledzie(wpis) {
  var klucz = wpis.id + '|' + wpis.data;
  delete S.tapy[klucz]; // licznik 3-tapów nie ma już sensu
  delete S.wisiace[klucz];
  if (S.timery[klucz]) { clearTimeout(S.timery[klucz]); delete S.timery[klucz]; }
  S.bledyKafli[klucz] = Date.now();
  setTimeout(function () {
    // wygaszenie błysku .blad — render tylko gdy wpis jeszcze tam jest
    // (user mógł w międzyczasie zmienić zdanie i mieć nową intencję)
    if (S.bledyKafli[klucz] && Date.now() - S.bledyKafli[klucz] >= BLYK_BLEDU_MS - 50) {
      delete S.bledyKafli[klucz];
      if (S.stan && S.stan.obecnosci) renderuj();
    }
  }, BLYK_BLEDU_MS + 60);
}

/* r31: nakładka „Sesja wygasła" — NIE przełączamy ekranu (lista z kolorami
 * czekających intencji zostaje pod spodem, user widzi co jeszcze nie
 * doleciało), tylko dokładamy warstwę z przyciskiem Google i liczbą
 * oczekujących.
 * renderuj() przerysowuje #app — dlatego nakładka żyje w body i jest
 * przerysowywana przez zsynchronizujWisiace→renderuj NIE ruszana; tu
 * tylko odświeżamy licznik wpisów w istniejącej nakładce. */
function pokazNakladkeWygaslaSesje() {
  var stara = document.getElementById('nakladka-wygasla');
  if (stara) { odswiezLicznikNakladki(stara); return; }
  var tlo = document.createElement('div');
  tlo.className = 'tlo-modal';
  tlo.id = 'nakladka-wygasla';
  tlo.innerHTML =
    '<div class="modal" style="text-align:center">' +
      '<h2>Sesja wygasła</h2>' +
      '<p style="font-size:.9rem;color:var(--szary)">Sesja Google kończy się po około godzinie — to nie błąd, tylko zabezpieczenie.</p>' +
      '<p style="font-size:.9rem">Twoje kliknięcia (<b id="nakladka-ile">0</b>) czekają w kolejce i nic nie przepadło — zaloguj się ponownie, a lista dokończy wysyłkę do arkusza.</p>' +
      '<div class="przycisk-w-srodku" id="nakladka-google"></div>' +
      '<p style="font-size:.78rem;color:var(--szary)">Chcesz zostawić to na później? Nic nie zginie — kolejka przetrwa zamknięcie strony i dokończy się po powrocie.</p>' +
      '<button class="link-tryb" id="nakladka-pokaz-liste" style="font-size:.8rem;margin-top:2px">Później — chcę jeszcze poprawiać listę</button>' +
      '<button class="link-tryb" id="nakladka-porzuc" style="font-size:.78rem;margin-top:6px">Wyloguj się i porzuć oczekujące zmiany</button>' +
    '</div>';
  document.body.appendChild(tlo);
  odswiezLicznikNakladki(tlo);
  tlo.querySelector('#nakladka-pokaz-liste').addEventListener('click', function () {
    tlo.remove(); // baner pauzy (renderuj) przejmuje wskazanie drogi powrotu
    renderuj();   // rysuje listę + baner pauzy (pauza ustawiona, kolejka wisi)
  });
  tlo.querySelector('#nakladka-porzuc').addEventListener('click', function () {
    if (!confirm('Porzucić ' + S.kolejka.length + ' oczekujących zmian i wylogować się?\n' +
        'Kliknięcia, które nie dotarły jeszcze do arkusza, przepadną.')) return;
    wyloguj(); // czyści token, kolejkę i przeładowuje stronę
  });
  zainicjujGoogleWNakladce(tlo);
}

function odswiezLicznikNakladki(tlo) {
  var el = tlo.querySelector('#nakladka-ile');
  if (el) el.textContent = String(S.kolejka.length);
}

/* GIS w nakładce: initialize BYŁ już zrobiony (zainicjujGoogle przy
 * starcie ekranu logowania) — ponowne initialize z tym samym client_id
 * jest dozwolone i podmienia callback. Renderujemy przycisk w nakładce
 * i wsuwamy One Tap (klient z zapamiętanym kontem = jeden klik). */
function zainicjujGoogleWNakladce(tlo) {
  var pojemnik = tlo.querySelector('#nakladka-google');
  if (!pojemnik) return;
  if (!K.KLUCZ) {
    pojemnik.innerHTML = '<p style="font-size:.85rem;color:var(--blad)">Brak Client ID — odśwież stronę i zaloguj się zwykłym przyciskiem.</p>';
    return;
  }
  var proby = 0;
  (function czekaj() {
    if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
      google.accounts.id.initialize({
        client_id: K.KLUCZ,
        callback: function (odp) { poPonownymZalogowaniu(odp.credential); }
      });
      google.accounts.id.renderButton(
        pojemnik,
        { theme: 'outline', size: 'large', text: 'signin_with', locale: 'pl' }
      );
      try { google.accounts.id.prompt(function (n) {}); } catch (ign) { }
      return;
    }
    if (++proby < 40) setTimeout(czekaj, 250); // 10 s na GIS
  })();
}

/* r31: koniec pauzy po ponownym zalogowaniu — nowy token, nakładka
 * znika, ale pauzę 'sesja' zdejmie dopiero udany dajStan (gdyby nowy
 * token też był odrzucony, odswiezStan na BLAD_TOKENA przywróci
 * nakładkę — intencje wciąż na miejscu). Przy sukcesie odswiezStan
 * sam zdejmie pauzę i ruszy pętlę — kolejka się drenuje. */
function poPonownymZalogowaniu(token) {
  TOKEN = token;
  zapiszSesje(token);
  var nakladka = document.getElementById('nakladka-wygasla');
  if (nakladka) nakladka.remove();
  odswiezStan();
}

/* wspólna obsługa błędów API (protokół z doPost v0.2.0) */
function obsluzBlad(e, w) {
  var blad = e ? e.message : (w && w.blad);
  if (blad === 'ARKUSZ_BRAK') {
    // r31: NIE czyścimy kolejki — akcja się nie wykonała, intencje
    // czekają (pauza 'arkusz' z kolejki albo najbliższe dajStan);
    // odswiezStan pokaże ekran problemu, a gdy arkusz wróci (S.próbuj
    // ponownie / F5), sukces zdejmie pauzę i drenuje
    zsynchronizujWisiace();
    odswiezStan();
    return;
  }
  if (blad === 'BRAK_DOSTEPU' || blad === 'BLAD_TOKENA') {
    // r31: gdy wisi kolejka (pauza 'sesja' albo intencje w pamięci),
    // BLAD_TOKENA NIE wylogowuje — nakładka „Sesja wygasła" z przyciskiem
    // Google; po ponownym zalogowaniu dajStan potwierdza token i kolejka
    // sama się drenuje. Dotyczy też akcji z modali (grupy/członkowie)
    // padłych na wygasłym tokenie. Bez kolejki — po staremu: sprzątamy
    // zapamiętaną sesję (żeby F5 nie kręciło w kółko „Wracam do
    // dziennika…") i wracamy do logowania.
    if (blad === 'BLAD_TOKENA' && (S.pauza === 'sesja' || S.kolejka.length || S.wLocie)) {
      wyczyscSesje();
      S.pauza = 'sesja';
      zsynchronizujWisiace();
      renderuj();
      pokazNakladkeWygaslaSesje();
      return;
    }
    if (blad === 'BLAD_TOKENA') wyczyscSesje();
    TOKEN = '';
    S.stan = null;
    start();
    return;
  }
  // błąd akcji: oznacz kafel „Ponów" (jeden wspólny dymek na dole listy)
  S.bladAkcji = (w && w.opis) || blad || 'Nieznany błąd';
  renderuj();
}

/* r25: błąd akcji wywołanej Z MODALA — alert() przebija się przez
 * otwarte okno modalne (dymek „Ponów" rysuje się na liście POD modalem
 * i jest niewidoczny — stąd u właściciela „nic się nie dzieje").
 * Błędy sesji (BLAD_TOKENA / BRAK_DOSTEPU / ARKUSZ_BRAK) to zmiana
 * ekranu, nie komunikat — te kierujemy przez obsluzBlad jak dotąd. */
function bladModalny(w) {
  var blad = w && w.blad;
  if (blad === 'BLAD_TOKENA' || blad === 'BRAK_DOSTEPU' || blad === 'ARKUSZ_BRAK') {
    obsluzBlad(null, w);
    return;
  }
  if (blad === 'NIEZNANA_AKCJA') {
    alert('To działanie jest jeszcze nieznane dla silnika po stronie Google.' +
      (S.stan && S.stan.wersja ? '\nSerwer arkusza: ' + S.stan.wersja : '') +
      '\nStrona: ' + WERSJA_UI + '.' +
      '\n\nNajczęstsza przyczyna: strona jest już nowa, ale właściciel nie wgrał jeszcze nowego kodu do Apps Script.' +
      '\nInstrukcja: script.google.com → projekt Dziennika → zaznacz cały kod (Ctrl+A) → wklej nowy plik → zapisz (Ctrl+S) → Wdróż → Zarządzaj wdrożeniami → ✎ → Nowa wersja → Wdróż.' +
      '\nPotem odśwież stronę i spróbuj ponownie.');
    return;
  }
  alert('Operacja nie powiodła się: ' + ((w && w.opis) || blad || 'nieznany błąd') + '. Spróbuj ponownie.');
}

/* ------------------------------------------------ widok: członkowie */
function renderujCzlonkow(app) {
  var sortImie = S.sortowanie !== 'nazwisko';
  var wszyscy = S.stan.zawodnicy.slice().sort(function (a, b) {
    return sortImie
      ? a.imie.localeCompare(b.imie, 'pl') || a.nazwisko.localeCompare(b.nazwisko, 'pl')
      : a.nazwisko.localeCompare(b.nazwisko, 'pl') || a.imie.localeCompare(b.imie, 'pl');
  });
  var aktywni = wszyscy.filter(function (z) { return z.aktywny; });
  var nieaktywni = wszyscy.filter(function (z) { return !z.aktywny; });

  app.innerHTML =
    '<div class="topbar">' +
      '<div class="rzad1">' +
        /* r46: 📋 powrót do Obecności w topbarze — stopka przestała być
         * przyklejona (teraz leży na końcu strony), więc z widoku
         * członków musi dać się wrócić BEZ scrollowania całej listy.
         * r65 (prośba Tomka: „przycisk «obecność» przenieś z lewej
         * strony na prawą — tam gdzie są pozostałe przyciski"):
         * Z LEWEJ (przed licznikiem) NA PRAWĄ — teraz jest OSTATNIM
         * przyciskiem topbara, w rzędzie z Importem i Dodaj. */
        '<span class="licznik" title="Aktywni członkowie klubu">Członkowie (' + aktywni.length + ')</span>' +
        '<button class="btn-ikona" id="btn-import" title="Wklej listę zawodników (Nazwisko Imię)">' + IKONY.pobierz + '<span class="lbl-tb">Import</span></button>' +
        '<button class="btn-ikona" id="btn-dodaj">' + IKONY.dodaj + '<span class="lbl-tb">Dodaj</span></button>' +
        '<button class="btn-ikona" id="btn-obecnosc" title="Powrót do listy obecności">' + IKONY.obecnosc + '<span class="lbl-tb">← Obecność</span></button>' +
      '</div>' +
      /* r37: członkowie — szukaj rozwijane tą samą lupą co w Obecności
       * (jednolity wzorzec: drugi wiersz + .otwarty; bez „Obecności"-owej
       * daty i sortowania, tu wystarcza filtr) */
      '<div class="rzad2 rzad2-mobilny otwarty">' +
        '<input class="szukaj" id="szukaj-czlonkowie" type="search" placeholder="Szukaj…" value="' + esc(S.szukane) + '">' +
      '</div>' +
    '</div>' +
    '<div class="lista" style="display:block;max-width:720px">' +
      banerWersji() +
      banerPauzy() +
      banerAktualizacji() +
      wszyscy.filter(function (z) {
        if (!S.szukane) return true;
        var sz = S.szukane.toLowerCase();
        return (z.imie + ' ' + z.nazwisko).toLowerCase().indexOf(sz) !== -1;
      }).map(function (z) {
        /* r75 (prośba Tomka: „w widoku członkowie ukryj grupę i datę
         * dołączenia. np GR1 · dołączył: 22.11.2026"): w wierszu listy
         * zostaje samo imię i nazwisko. ZOSTAJĄ natomiast „ur. … (NN l.)"
         * i znacznik NIEAKTYWNY (funkcjonalne — o nie nie prosił); gdy
         * żadne z nich nie występuje, wiersz w ogóle nie dostaje linii
         * small. Grupa i data dołączenia nadal są w oknie EDYCJI członka. */
        var drobiazgi = [];
        if (z.ur) drobiazgi.push('ur. ' + formatujDate(z.ur) + ' (' + wiek(z.ur) + ' l.)');
        if (!z.aktywny) drobiazgi.push('NIEAKTYWNY');
        return '<div class="wiersz-czlonka' + (z.aktywny ? '' : ' nieaktywny') + '" data-id="' + esc(z.id) + '">' +
          '<div class="dane"><b>' + (S.sortowanie === 'nazwisko'
            ? esc(z.nazwisko + ' ' + z.imie)
            : esc(z.imie + ' ' + z.nazwisko)) + '</b>' +
          (drobiazgi.length ? '<small>' + drobiazgi.join(' · ') + '</small>' : '') + '</div>' +
          '<div class="akcje">' +
            '<button data-akcja="edytuj" data-id="' + esc(z.id) + '">' + IKONY.edytuj + 'Edytuj</button>' +
            '<button data-akcja="przelacz" data-id="' + esc(z.id) + '">' + (z.aktywny ? IKONY.deaktywuj + 'Deaktywuj' : IKONY.aktywuj + 'Aktywuj') + '</button>' +
          '</div></div>';
      }).join('') +
      (nieaktywni.length ? '<p class="oplucie">Osoby nieaktywne nie pojawiają się na liście obecności; ich historia zostaje.</p>' : '') +
      (S.bladAkcji ? '<p class="oplucie" style="color:var(--blad)">Ostatnia operacja się nie powiodła: ' + esc(S.bladAkcji) + ' — spróbuj ponownie.</p>' : '') +
    '</div>' +
    '<div class="stopka">' +
      /* r56 (prośba Tomka): e-mail/wersja/Wyloguj POD przyciskami trybów
       * — jednolita kolejność jak w widoku Obecności */
      '<div class="wiersz">' +
        '<button id="stopka-obecnosc">' + IKONY.obecnosc + 'Obecność</button>' +
        '<button class="on" id="stopka-czlonkowie">' + IKONY.czlonkowie + 'Członkowie</button>' +
        (S.stan.rola === 'admin' ? '<button id="stopka-raporty">' + IKONY.raporty + 'Raporty</button>' : '') +
        /* r44: dźwięk tapnięcia wł./wył. — jak w widoku Obecności */
        '<button id="stopka-dzwiek" class="stopka-dzwiek' + (S.dzwiek ? '' : ' wylaczony') + '" title="Dźwięk tapnięcia: ' +
          (S.dzwiek ? 'włączony' : 'wyłączony') + '" aria-label="Dźwięk tapnięcia">' + (S.dzwiek ? IKONY.dzwiek : IKONY.cisza) + '</button>' +
        /* r59: tryb nocny/dzienny — jak w widoku Obecności */
        '<button id="stopka-temat" class="stopka-temat" title="Tryb nocny: ' +
          (S.temat === 'noc' ? 'włączony' : 'wyłączony') + '" aria-label="Tryb nocny">' + (S.temat === 'noc' ? IKONY.ksiezyc : IKONY.slonce) + '</button>' +
      '</div>' +
      '<p class="wersja">' + esc(S.stan.email) + ' · strona ' + WERSJA_UI + ' · serwer ' + esc(S.stan.wersja || '?') +
        ' · <button class="link-wyloguj" id="stopka-wyloguj" title="Zakończ sesję na tym urządzeniu">Wyloguj</button></p>' +
    '</div>';

  podpinzCzlonkow();
}

/** Wiek z daty urodzenia RRRR-MM-DD (pełne lata; „?" gdy data bezsensowna). */
function wiek(ur) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ur || ''));
  if (!m) return '?';
  var d = new Date();
  var w = d.getFullYear() - Number(m[1]);
  var mies = d.getMonth() + 1 - Number(m[2]);
  if (mies < 0 || (mies === 0 && d.getDate() < Number(m[3]))) w--;
  return (w >= 0 && w < 130) ? String(w) : '?';
}

/** Import hurtowy: modal z polem na listę „Nazwisko Imię". */
function modalImportu() {
  var tlo = document.createElement('div');
  tlo.className = 'tlo-modal';
  tlo.innerHTML =
    '<div class="modal">' +
      '<h2>' + IKONY.pobierz + 'Import zawodników</h2>' +
      '<p style="font-size:.85rem;color:var(--szary);margin:0 0 6px">Wklej listę — jedna osoba na wiersz:' +
      ' <b>Nazwisko Imię</b>, opcjonalnie po przecinku grupa i data urodzenia (RRRR-MM-DD).' +
      ' Osoby już będące w arkuszu są pomijane (bez dublowania).</p>' +
      '<textarea id="f-import" rows="9" style="width:100%;border:1px solid var(--linia);border-radius:8px;padding:8px;font:inherit;font-size:.9rem" placeholder="Bochenek Bartosz&#10;Cygan Jakub, GR2&#10;Kotajny Karolina, GR1, 2008-04-12"></textarea>' +
      '<div class="przyciski">' +
        '<button class="btn-drugi" id="f-anuluj">Anuluj</button>' +
        '<button class="btn-glowny" id="f-importuj">Importuj</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(tlo);
  tlo.querySelector('#f-anuluj').addEventListener('click', function () { tlo.remove(); });
  tlo.querySelector('#f-importuj').addEventListener('click', function () {
    var tekst = tlo.querySelector('#f-import').value;
    if (!tekst.trim()) { alert('Wklej najpierw listę zawodników.'); return; }
    var btn = tlo.querySelector('#f-importuj');
    btn.disabled = true; btn.textContent = 'Importuję…';
    wywolaj('importujUczestnikow', { token: TOKEN, tekst: tekst }, function (e, w) {
      /* r45: przy błędzie formularz ZOSTAJE z wklejoną listą (do v0.6.4
       * znikał i treść przepadała) — przycisk wraca, można poprawić */
      if (e || !w.ok) {
        btn.disabled = false; btn.textContent = 'Importuj';
        if (e) alert('Błąd importu: ' + e.message); else bladModalny(w);
        return;
      }
      tlo.remove();
      var raport = 'Dodano: ' + w.dodano + ' · pominięto (już są): ' + w.pominieto;
      if (w.bledy && w.bledy.length) {
        raport += '\n\nWiersze z problemami (popraw i wklej ponownie tylko te):\n' + w.bledy.join('\n');
      }
      alert(raport);
      // r26: lista od razu pełna (optymistyczne odświeżenie z potwierdzeniem);
      // szczegółów nie scalamy (import zwraca tylko liczby) — dajStan
      // dowiezie stan, retry aż go zobaczy (liczba zawodników rośnie)
      var przed = S.stan.zawodnicy.length;
      przyjmijStan(w, function () { /* licznik nietykalny do potwierdzenia */ },
        function (serwer) { return serwer.zawodnicy.length >= przed + (w.dodano || 0); });
    });
  });
}

/* r24: modal dodania/edycji członka. Nowa grupa → dodajGrupe; istniejąca
 * grupa → edytujCzlonka. Od r62 DRUGI parametr: szybkaEdycja=true →
 * modal otwarty z DŁUGIEGO PRZYTRZYMANIA kafla (r61): pole Grupa UKRYTE
 * (r62 prośba Tomka — szybka korekta imienia/nazwiska/daty ur., bez
 * dźwigni przenosin między grupami pod palcem); select zostaje w DOM
 * z GRUPĄ BEZ ZMIAN, więc zapis niczego nie rusza i backend pracuje
 * jak dotąd. Pełna edycja z grupą: widok Członkowie → Edytuj. */
function modalDodajEdytuj(z, szybkaEdycja) {
  var tlo = document.createElement('div');
  tlo.className = 'tlo-modal';
  var kody = S.stan.grupy.map(function (g) { return g.kod; });
  var grupyOpcje = S.stan.grupy.slice();
  if (z && z.grupa && kody.indexOf(z.grupa) === -1) {
    grupyOpcje.push({ kod: z.grupa, nazwa: '' });
  }
  // r24: brak grup w arkuszu → nie da się dodać członka (grupa wymagana);
  // kierujemy na ＋ zamiast cichego domyślnego GR1 (apka = jedyny interfejs)
  if (grupyOpcje.length === 0) {
    alert('Najpierw dodaj grupę (lupa na górze → Dodaj grupę), potem dodawaj zawodników.');
    return;
  }
  tlo.innerHTML =
    '<div class="modal">' +
      /* r63 (prośba Tomka): było „Edytuj członka" — „Edycja danych
       * osobowych" mówi wprost, co tu się robi (dodawanie ma swój
       * nagłówek bez zmian). */
      '<h2>' + (z ? 'Edycja danych osobowych' : 'Dodaj członka') + '</h2>' +
      '<label>Imię</label><input id="f-imie" value="' + esc(z ? z.imie : '') + '" autocomplete="off">' +
      '<label>Nazwisko</label><input id="f-nazwisko" value="' + esc(z ? z.nazwisko : '') + '" autocomplete="off">' +
      '<label>Data urodzenia (opcjonalnie)</label>' +
      '<input id="f-ur" type="date" value="' + esc(z ? (z.ur || '') : '') + '" max="' + lokalnaData(new Date()) + '">' +
      /* r51 (prośba Tomka: „w przycisku dodawania nowego członka / uczestnika
       * ukryj pole grupa"): przy DODAWANIU pole Grupa jest ukryte — nowy
       * członek trafia do PIERWSZEJ grupy z listy; grupę zmieni się
       * później w Edytuj (tam pole zostaje widoczne) albo w arkuszu.
       * r62: UKRYTE także przy SZYBKEJ EDYCJI z długiego przytrzymania
       * (z && !szybkaEdycja poniżej) — pełna edycja z grupą: Członkowie.
       * Pole zostaje w DOM (tylko display:none), więc zapis wysyła
       * prawidłowy kod grupy i backend v0.2.10 pracuje bez zmian;
       * „+ nowa grupa" z tego modalu jest przy dodawaniu nieosiągalna
       * (ukryty select nie zmieni wartości) — grupy dodaje się lupą 🔍
       * → ＋ Dodaj grupę (r24). */
      '<label' + (z && !szybkaEdycja ? '' : ' style="display:none"') + '>Grupa</label>' +
      '<select id="f-grupa"' + (z && !szybkaEdycja ? '' : ' style="display:none"') + '>' +
        grupyOpcje.map(function (g) {
          return '<option value="' + esc(g.kod) + '">' + esc(g.nazwa ? g.nazwa + ' (' + g.kod + ')' : g.kod) + '</option>';
        }).join('') +
        '<option value="__nowa">+ nowa grupa (wpisz niżej)…</option>' +
      '</select>' +
      '<label id="lbl-nowa" style="display:none">Nazwa nowej grupy (np. GR3)</label>' +
      '<input id="f-nowa" style="display:none" placeholder="GR3" autocomplete="off">' +
      '<div class="przyciski">' +
        '<button class="btn-drugi" id="f-anuluj">Anuluj</button>' +
        '<button class="btn-glowny" id="f-zapisz">' + (z ? 'Zapisz zmiany' : 'Dodaj') + '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(tlo);

  var sel = tlo.querySelector('#f-grupa');
  if (z) sel.value = z.grupa;
  sel.addEventListener('change', function () {
    var nowa = sel.value === '__nowa';
    tlo.querySelector('#lbl-nowa').style.display = nowa ? 'block' : 'none';
    tlo.querySelector('#f-nowa').style.display = nowa ? 'block' : 'none';
  });
  tlo.querySelector('#f-anuluj').addEventListener('click', function () { tlo.remove(); });
  tlo.querySelector('#f-zapisz').addEventListener('click', function () {
    var imie = tlo.querySelector('#f-imie').value.trim();
    var nazwisko = tlo.querySelector('#f-nazwisko').value.trim();
    var ur = tlo.querySelector('#f-ur').value;
    var grupa = sel.value === '__nowa'
      ? tlo.querySelector('#f-nowa').value.trim().toUpperCase().replace(/\s+/g, '')
      : sel.value;
    if (!imie || !nazwisko) { alert('Imię i nazwisko są wymagane.'); return; }
    // r24: grupa JAWNIE wymagana — bez cichego domyślnego GR1 (grupy
    // prowadzi wyłącznie arkusz Grupy, apka niczego nie wymyśla)
    if (sel.value === '__nowa' && !grupa) { alert('Podaj kod nowej grupy (np. GR1).'); return; }
    if (!grupa) { alert('Wybierz grupę (albo utwórz nową).'); return; }

    /* r45 (zgłoszenie Tomka: „dialog nie pokazuje stanu zapisuje, jest
     * martwy — użytkownik nie wie, co się dzieje"): przycisk dostaje
     * stan „Zapisuję…" (r69: forma 1. os., jak „Importuję…") + blokadę —
     * to JEDNOCZEŚNIE ochrona przed drugim
     * kliknięciem w trakcie wysyłki (do v0.6.4 dubel klik = DWA zawodniki,
     * każde dodajCzlonka ma własne ID) i jasny sygnał, że zapis leci.
     * Wzorzec z modala importu („Importuję…"); przy błędzie formularz
     * ZOSTAJE z danymi (do v0.6.4 znikał i wpisywane dane przepadały). */
    var btnZapisz = tlo.querySelector('#f-zapisz');
    var etykietaZapisz = btnZapisz.textContent;
    btnZapisz.disabled = true;
    btnZapisz.textContent = 'Zapisuję…';

    var zakoncz = function (e, w) {
      if (e || !w.ok) {
        // błąd: formularz zostaje (dane nie przepadają), przycisk wraca
        btnZapisz.disabled = false;
        btnZapisz.textContent = etykietaZapisz;
        if (e) alert('Błąd zapisu: ' + e.message); else bladModalny(w);
        return;
      }
      tlo.remove();
      // r26: nowy członek widoczny od razu (id zwraca backend), edycja
      // scalana lokalnie; dajStan potwierdza z arkusza (z retry)
      if (z) {
        przyjmijStan(w, function (stan) {
          stan.zawodnicy.forEach(function (c) {
            if (c.id === z.id) { c.imie = imie; c.nazwisko = nazwisko; c.grupa = grupa; c.ur = ur; }
          });
        }, function (serwer) {
          var c = null;
          serwer.zawodnicy.forEach(function (x) { if (x.id === z.id) c = x; });
          return c ? (c.imie === imie && c.nazwisko === nazwisko && c.grupa === grupa) : false;
        });
      } else {
        var nowyId = w.id || '';
        przyjmijStan(w, function (stan) {
          if (nowyId && !stan.zawodnicy.some(function (c) { return c.id === nowyId; })) {
            stan.zawodnicy.push({ id: nowyId, imie: imie, nazwisko: nazwisko, grupa: grupa, aktywny: true, dolaczyl: lokalnaData(new Date()), ur: ur || '', uwagi: '' });
          }
        }, function (serwer) {
          return !nowyId || serwer.zawodnicy.some(function (c) { return c.id === nowyId; });
        });
      }
    };
    if (z) wywolaj('edytujCzlonka', { token: TOKEN, id: z.id, imie: imie, nazwisko: nazwisko, grupa: grupa, ur: ur }, zakoncz);
    else wywolaj('dodajCzlonka', { token: TOKEN, imie: imie, nazwisko: nazwisko, grupa: grupa, ur: ur }, zakoncz);
  });
}

/* ------------------------------------------------ odświeżanie: patrz scalZmiane/odswiezStan wyżej (r26) */

/* r26 („grupa dodaje się dopiero po przelogowaniu"): Google Sheets
 * NIE gwarantuje, że odczyt w KOLEJNYM wykonaniu Apps Script zobaczy
 * zapis z wykonania poprzedniego (dajStan tuż po dodajGrupe potrafi
 * wrócić ze stanem sprzed zmiany). Dlatego po każdej mutacji:
 *  1) OPTYMISTYCZNIE scalamy zmianę do S.stan (użytkownik widzi ją
 *     natychmiast), 2) odświeżamy z potwierdzeniem: dopóki dajStan
 *     nie pokaże zmiany, ponawiamy (max 3 próby) — po czym stan
 *     serwera wygrywa (arkusz = prawda).
 * r28 (docelowe rozwiązanie): backend v0.2.6+ dokleja do KAŻDEJ
 * odpowiedzi mutacji pełny „stan" z tego samego wykonania (spójny
 * z zapisem). Gdy jest — bierzemy go bez żadnego dajStan ani retry;
 * scalanie/retry zostaje jako fallback dla starszego serwera. */
function przyjmijStan(w, modyfikator, potwierdz) {
  // fast-path: serwer v0.2.6+ sam przysłał stan mutacji
  if (w && w.stan && !w.stan.brakDostepu) {
    S.stan = w.stan;
    // r32: stan wprost z odpowiedzi — obecności = prawda arkusza
    // (czekające intencje żyją w S.kolejce/S.wLocie i kafelHtml koloruje
    // je osobno, z S.wisiace). Uwaga: stan z mutacji GRUP nie zna
    // intencji obecności — ale to bez znaczenia, bo kafel nie opiera
    // się już na „naniesionych" intencjach.
    // r43: „dziś" = dziś URZĄDZENIA (kalendarz trenera); dzisiaj z serwera
    // tylko awaryjnie. Serwer w strefie za urządzeniem (albo klient Google
    // z innej strefy) odpowiadał między północą a swoją północą „wczoraj"
    // → apka otwierała się na wczoraj i pierwszy tap lądował pod wczorajszą
    // datą z dzisiejszym timestampem (repro r43, scenariusz D).
    if (!S.data) S.data = lokalnaData(new Date()) || w.stan.dzisiaj || '';
    renderuj();
    return;
  }
  // fallback (serwer v0.2.5): optymistyczny merge + potwierdzany retry
  scalZmiane(modyfikator, potwierdz);
}

function scalZmiane(modyfikator, potwierdz) {
  if (!S.stan) return;
  modyfikator(S.stan);
  renderuj();
  odswiezStan(null, 3, potwierdz);
}

/* r26: odświeżenie z „potwierdzeniem zmiany". potwierdz(stanSerwera) →
 * true = odczyt już widzi naszą zmianę (koniec), false = jeszcze nie →
 * kolejna próba po 1,2s (max `proby`). Bez potwierdzenia działa jak
 * zwykłe odswiezStan (jedno dajStan + render). */
function odswiezStan(cb, proby, potwierdz, cicho) {
  wywolaj('dajStan', { token: TOKEN }, function (e, w) {
    if (e) {
      /* r34: cicho=true (powrót do apki) — błąd sieci przy odświeżaniu
       * w tle NIE ma prawa zamiatać ekranu dziennika; user zostaje
       * na tym, co widział (dane i tak nie starsze niż jego ostatnia
       * akcja; przy następnej akcji dostanie normalny komunikat) */
      if (cicho) return;
      document.getElementById('app').innerHTML =
        '<div class="ekran-pelny"><h1 class="blad-tekst">Błąd połączenia</h1>' +
        '<p>' + esc(e.message) + '</p>' +
        '<div class="przyciski" style="display:flex;gap:10px;margin-top:8px">' +
        '<button class="btn-glowny" style="border:none;border-radius:10px;padding:12px 20px" onclick="location.reload()">Odśwież</button></div>' +
        '<p style="font-size:.8rem;color:var(--szary)">To zwykle chwilowa niedostępność. Jeśli trwa — zgłoś właścicielowi.</p></div>';
      return;
    }
    if (w && w.blad === 'BLAD_TOKENA') {
      // r31: gdy wisi kolejka (pauza 'sesja'), ZOSTAJEMY przy nakładce —
      // intencje czekają na ponowne zalogowanie, nie przerysowujemy
      // ekranu logowaniem. Odświeżamy tylko nakładkę (licznik). Bez
      // kolejki — po staremu: sprzątamy zapamiętany token (żeby F5 nie
      // kręciło w kółko „Wracam do dziennika…") → logowanie.
      if (S.pauza === 'sesja') {
        pokazNakladkeWygaslaSesje();
        return;
      }
      wyczyscSesje();
      TOKEN = '';
      start();
      return;
    }
    if (w && w.blad === 'ARKUSZ_BRAK') {
      S.stan = { arkuszBrak: true, brakDostepu: true };
      renderuj();
      if (cb) cb();
      return;
    }
    if (w && w.blad === 'BRAK_DOSTEPU') {
      // odmowa z API (e-mail poza białą listą) → ekran odmowy (nie crash
      // na pustym stanie — bug znaleziony testem E2E rundy 17)
      S.stan = { brakDostepu: true, email: w.email, pustaLista: !!w.pustaLista };
      renderuj();
      if (cb) cb();
      return;
    }
    // r27: odczyt jeszcze NIE widzi naszej zmiany (spójność arkusza) →
    // NIE nadpisujemy stanu lokalnego (optymistyczna grupa by zniknęła);
    // ponawiamy po 1,2 s; po wyczerpaniu prób arkusz wygrywa (przyjmujemy
    // odczyt — użytkownik zobaczy stan faktyczny)
    if (potwierdz && !potwierdz(w)) {
      if (proby > 1) {
        setTimeout(function () { odswiezStan(cb, proby - 1, potwierdz); }, 1200);
        return;
      }
    }
    S.stan = w;
    // r31: pierwszy udany stan = moment na kolejkę z localStorage (F5
    // w trakcie wysyłki). Udany dajStan dowodzi, że token ŻYJE i arkusz
    // ODPOWIADA — więc obie pauzy ('sesja' i 'arkusz') schodzą.
    // r32: bez optymizmu — kafel pokaże prawdę arkusza, intencje
    // czekające w kolejce drenują się w tle (kolory z S.wisiace).
    if (!KOLEJKA_WCZYTANA) {
      odczytajKolejke();
      KOLEJKA_WCZYTANA = true;
    }
    S.pauza = null;
    if (!S.data) S.data = lokalnaData(new Date()) || w.dzisiaj || ''; // r43: dziś urządzenia (patrz przyjmijStan)
    if (!S.sortowanie) S.sortowanie = (w.ustawienia && w.ustawienia.SORTOWANIE_DOMYSLNE) || 'imie';
    var zapisane = null;
    try { zapisane = localStorage.getItem('sortowanie'); } catch (ign) {}
    if (zapisane === 'imie' || zapisane === 'nazwisko') S.sortowanie = zapisane;
    if (cb) cb(); else renderuj();
    wysylaKolejke(); // r31: kolejka czeka? pętla rusza (pauza zdjęta/jej nie było)
  });
}

/* ------------------------------------------------ podpinanie zdarzeń */
function podpinz() {
  var el = function (id) { return document.getElementById(id); };

  if (el('data')) el('data').addEventListener('change', function () {
    S.data = this.value || lokalnaData(new Date());
    S.dataRecznie = true; // r42: świadomy wybór — auto-przeskok na dziś nie rusza
    renderuj();
  });
  /* r37: szukaj ŻYJE tylko w drugim wierszu (rozwijany lupą) — na
   * desktopie i na telefonie to samo pole #szukaj-mobilny (pole #szukaj
   * z pierwszego wiersza skasowane w przeglądzie UI). */
  if (el('szukaj-mobilny')) el('szukaj-mobilny').addEventListener('input', function () {
    S.szukane = this.value;
    var kontener = document.querySelector('.lista');
    var lista = widoczni();
    kontener.innerHTML = lista.map(kafelHtml).join('') +
      (S.bladAkcji ? dymekBledu() : '') +
      (lista.length === 0 ? '<p class="oplucie" style="text-align:center">Brak zawodników spełniających kryteria.</p>' : '');
    podpinzKafelki();
    aktualizujLicznik();
  });
  if (el('btn-czlonkowie')) el('btn-czlonkowie').addEventListener('click', function () {
    S.trybCzlonkowie = true; S.szukane = ''; renderuj();
  });
  /* r70: Raporty — widok tylko dla roli admin; zakładka w topbarze,
   * przycisk w stopce (oba renderowane warunkowo) */
  if (el('btn-raporty')) el('btn-raporty').addEventListener('click', function () { otworzRaporty(); });
  if (el('stopka-raporty')) el('stopka-raporty').addEventListener('click', function () { otworzRaporty(); });
  /* r44: 🔊/🔇 — dźwięk tapnięcia wł./wył., wybór pamięta localStorage */
  if (el('stopka-dzwiek')) el('stopka-dzwiek').addEventListener('click', przelaczDzwiek);
  /* r59: ☀/🌙 — tryb nocny/dzienny (wybór pamięta localStorage) */
  if (el('stopka-temat')) el('stopka-temat').addEventListener('click', przelaczMotyw);
  /* r29→r37: lupa rozwija/zwija pole szukaj (drugi wiersz topbara) —
   * dotąd tylko mobile, teraz na każdym ekranie; przy otwarciu od razu
   * focus — można pisać bez drugiego kliknięcia. NIE renderujemy od
   * nowa całej strony (fokus by przepadł) — tylko klasa i wiersz. */
  if (el('btn-szukaj')) el('btn-szukaj').addEventListener('click', function () {
    var rzad2 = document.getElementById('rzad2-mobilny');
    if (!rzad2) return;
    var otwarty = rzad2.dataset.otwarty === '1';
    if (otwarty && !document.getElementById('szukaj-mobilny').value) {
      rzad2.dataset.otwarty = ''; // zwijanie tylko pustego pola (nie gubimy wpisu)
      rzad2.classList.remove('otwarty');
      this.classList.remove('on');
    } else {
      rzad2.dataset.otwarty = '1';
      rzad2.classList.add('otwarty');
      this.classList.add('on');
      document.getElementById('szukaj-mobilny').focus();
    }
  });
  /* r29→r37: sortowanie JEDNYM przełącznikiem — tap przełącza
   * imię ⇄ nazwisko (labelka przycisku odświeża się w pełnym renderze);
   * dotąd tylko mobile, teraz wszędzie (przełącznik „A→Z imię | A→Z
   * nazwisko" skasowany w przeglądzie UI). */
  if (el('btn-sort-k')) el('btn-sort-k').addEventListener('click', function () {
    ustawSortowanie(S.sortowanie === 'nazwisko' ? 'imie' : 'nazwisko');
  });
  if (el('stopka-wyloguj')) el('stopka-wyloguj').addEventListener('click', function () { wyloguj(); });
  // r31: baner pauzy — powrót nakładki „Sesja wygasła" bez utraty kolejki
  if (el('baner-pauzy-zaloguj')) el('baner-pauzy-zaloguj').addEventListener('click', function () {
    pokazNakladkeWygaslaSesje();
  });
  if (el('stopka-obecnosc')) el('stopka-obecnosc').addEventListener('click', function () {
    S.trybCzlonkowie = false; S.szukane = ''; renderuj();
  });
  if (el('stopka-czlonkowie')) el('stopka-czlonkowie').addEventListener('click', function () {
    S.trybCzlonkowie = true; S.szukane = ''; renderuj();
  });

  document.querySelectorAll('.grupy button').forEach(function (b) {
    b.addEventListener('click', function () {
      var kod = this.getAttribute('data-grupa');
      if (kod === '__nowa') { modalGrupy(null); return; } // r24: ➕ w pasku grup
      // r24: tap w JUŻ wybrany przycisk = edycja grupy (filtr jest aktywny,
      // to nie pomyli się z przełączaniem; "*" nie edytujemy)
      if (kod !== '*' && S.grupa === kod) {
        var g = null;
        S.stan.grupy.forEach(function (x) { if (x.kod === kod) g = x; });
        if (g) { modalGrupy(g); return; }
      }
      S.grupa = kod;
      renderuj();
    });
  });

  podpinzKafelki();
  dopasujMiejscePodDymkiem();
}

function sprobujPonownie() {
  S.bladAkcji = null;
  renderuj();
  odswiezStan();
}

/* --------------------------------------- r61: długie przytrzymanie kafla → edycja danych
 * (prośba Tomka: „czy to możliwe, aby długie przytrzymanie kafelka
 * powodowało otwarcie okna edycji jego danych, na wszystkich
 * urządzeniach i systemach"). Przytrzymanie ≥ DLUGIE_MS (500 ms — tyle
 * mniej więcej liczą systemowe long-pressy Androida/iOS) otwiera modal
 * edycji TEGO zawodnika; krótkie dotknięcie/klik = zwykły tap
 * (obecność) — semantyka tapu (r32/r41) BEZ zmian.
 *  - wejście: pointerdown (mysz/dotyk/rysik — jeden kod); bez
 *    PointerEvent (nie każdy Android go ma — r46) spadamy na
 *    mousedown + touchstart; po dotyku stare przeglądarki dosyłają
 *    ZGODNOŚCIOWY mousedown — ignorujemy go w DLUGIE_TOUCH ms po
 *    touchstart (bez tego odpalałby drugi timer PO puszczeniu palca);
 *  - anulowanie: puszczenie (up/cancel/leave) albo RUCH > DLUGIE_SLOP
 *    px (przewijanie listy nie otwiera modala; tolerancja na drżenie
 *    palca jak w systemowych long-pressach);
 *  - po otwarciu modala palec/przycisk wciąż leży na ekranie — klik
 *    z ich PUSZCZENIA przelknijKlik() zjada (kapturek na dokumencie
 *    do końca naciśnięcia +100 ms): obecność się nie odhacza, przypadkowy
 *    klik nie trafia w przyciski modala;
 *  - contextmenu na kaflach blokujemy (Android/Windows robią z długiego
 *    dotyku/prawego przycisku menu systemowe — na kaflu nie ma tam nic);
 *    iOS callout na .kafel blokuje CSS (-webkit-touch-callout w
 *    index.html; user-select był już od r40);
 *  - navigator.vibrate(20) tam, gdzie jest (Android) — wyczuwalny sygnał,
 *    że próg minął; iPhone jej nie ma i nic się nie dzieje;
 *  - edycja bez gestu (klawiatura) dostępna jak dotąd w widoku
 *    Członkowie — długie przytrzymanie to SKRÓT, nie zastępstwo. */
var DLUGIE_MS = 500;     // próg przytrzymania otwierający edycję
var DLUGIE_SLOP = 10;     // px ruchu znoszącego przytrzymanie
var DLUGIE_TOUCH = 700;  // okno „ten mousedown to zgodnościowy, po dotyku"

/* zjada KLIK z puszczenia palca/przycisku po długim przytrzymaniu —
 * do końca bieżącego naciśnięcia (up/cancel na dokumencie) + 100 ms
 * na sam klik. Kapturek (capture) na 'click' łapie wszystko: kafla
 * (nie odhaczy obecności) i modal/przyciski (nic nie kliknie). */
function przelknijKlik() {
  var lyk = function (e) { e.stopPropagation(); e.preventDefault(); };
  var koniec = function () {
    ['pointerup', 'mouseup', 'touchend', 'pointercancel', 'touchcancel'].forEach(function (ev) {
      document.removeEventListener(ev, koniec, true);
    });
    setTimeout(function () { document.removeEventListener('click', lyk, true); }, 100);
  };
  document.addEventListener('click', lyk, true);
  ['pointerup', 'mouseup', 'touchend', 'pointercancel', 'touchcancel'].forEach(function (ev) {
    document.addEventListener(ev, koniec, true);
  });
}

function podpinzDlugiePrzytrzymanie(b, z) {
  var timer = null, x0 = 0, y0 = 0, dotykO = 0;

  function startuj(e) {
    if (timer) return;                       // podwójny trigger — timer już biegnie
    if (e.button !== undefined && e.button !== 0) return; // prawy/środkowy nie startuje
    var t = (e.touches && e.touches[0]) || e;
    if (t.clientX === undefined) return;     // zdarzenie bez pozycji — nie da się pilnować ruchu
    x0 = t.clientX; y0 = t.clientY;
    timer = setTimeout(function () {
      timer = null;
      try { if (navigator.vibrate) navigator.vibrate(20); } catch (ign) { }
      przelknijKlik();
      modalDodajEdytuj(z, true);   // r62: SZYBKA EDYCJA — bez pola Grupa
    }, DLUGIE_MS);
  }
  function anuluj() { if (timer) { clearTimeout(timer); timer = null; } }
  function ruszone(e) {
    var t = (e.touches && e.touches[0]) || e;
    return t.clientX !== undefined &&
      (Math.abs(t.clientX - x0) > DLUGIE_SLOP || Math.abs(t.clientY - y0) > DLUGIE_SLOP);
  }

  b.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  if (window.PointerEvent) {
    b.addEventListener('pointerdown', startuj);
    b.addEventListener('pointermove', function (e) { if (ruszone(e)) anuluj(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      b.addEventListener(ev, anuluj);
    });
  } else {
    b.addEventListener('touchstart', function (e) { dotykO = Date.now(); startuj(e); });
    b.addEventListener('touchmove', function (e) { if (ruszone(e)) anuluj(); });
    b.addEventListener('touchend', anuluj);
    b.addEventListener('touchcancel', anuluj);
    b.addEventListener('mousedown', function (e) {
      if (Date.now() - dotykO < DLUGIE_TOUCH) return; // zgodnościowy po dotyku
      startuj(e);
    });
    b.addEventListener('mousemove', function (e) { if (ruszone(e)) anuluj(); });
    b.addEventListener('mouseup', anuluj);
    b.addEventListener('mouseleave', anuluj);
  }
}

function podpinzKafelki() {
  dopasujTekstKafli(); // r40: dopiero co narysowane kafle — teksty do szerokości
  document.querySelectorAll('.kafel').forEach(function (b) {
    var z = null;
    S.stan.zawodnicy.forEach(function (x) { if (x.id === b.getAttribute('data-id')) z = x; });
    if (z) podpinzDlugiePrzytrzymanie(b, z);   // r61: przytrzymanie ≥500 ms → edycja danych
    b.addEventListener('click', function () {
      var id = this.getAttribute('data-id');
      var z = null;
      S.stan.zawodnicy.forEach(function (x) { if (x.id === id) z = x; });
      if (z) tapZawodnika(z);
    });
  });
}

/* ------------------------------------------------ r40: dopasowanie tekstu kafla
 * Kolumna ma 95–116 px (r88), więc słowo dłuższe niż ~12 znaków nie mieści
 * się w wierszu i łamałoby się w środku z sierotą („Lewandowsk" + „a").
 * Dlatego po narysowaniu kafli każdą linię, która się nie mieści,
 * zmniejszamy dokładnie tyle, żeby się zmieściła — ale nie poniżej
 * MIN_CZCIONKA_KAFLA (czytelność). Tylko skrajnie długie nazwiska łamią
 * się dalej (hyphens: auto / overflow-wrap — patrz .nazwa w index.html).
 * Szerokość naturalną słowa mierzymy przy „bez zawijania" (klasa .pomiar
 * na liście) — jeden odczyt dla wszystkich linii, bez migotania: klasa
 * schodzi, zanim przeglądarka narysuje klatkę. Wywoływane po narysowaniu
 * listy i po zmianie szerokości okna (obrót telefonu) — dlatego na starcie
 * zerujemy własne rozmiary, żeby liczyć zawsze od stanu wyjściowego.
 * r88: podłoga 12→11,5px — kolumny chudną do 95px (7. kolumna na
 * desktopie, 4. na telefonie ≥410px), a 11,5px to wciąż czytelny
 * rozmiar, który ratuje szerokie 13-znakowe nazwiska („Błaszczykowska"
 * = 111px naturalnie) przed łamaniem w środku słowa (pomiar r88).
 * r89: podłoga jest też JEDYNYM parametrem siatki — szerokość kolumny
 * liczona od najszerszej linii składu (klamp 80–94px, patrz niżej),
 * więc „Lewandowsk" + sierota zdarza się tylko nazwiskom-potworom. */
var MIN_CZCIONKA_KAFLA = 11.5;

/* r40: dymek błędu (.ponow) jest przyklejony do dołu ekranu — widać go
 * od razu (dotąd stał w flow na końcu listy, czyli poza ekranem), ale
 * przez ten czas zasłania dolne kafle. Lista dostaje więc dokładnie tyle
 * miejsca u dołu, żeby dało się wszystko przewinąć ponad dymek:
 * wysokość dymku (zależy od długości komunikatu i szerokości ekranu)
 * + 16 px odstępu + 24 px luzu. Bez dymku lista wraca do odstępu
 * z index.html. r46: bez członu „stopka" — stopka leży teraz na końcu
 * strony (nie przyklejona), więc nie zasłania listy. */
function dopasujMiejscePodDymkiem() {
  var lista = document.querySelector('.lista');
  if (!lista) return;
  var dymek = document.querySelector('.ponow');
  lista.style.paddingBottom = dymek
    ? (dymek.offsetHeight + 16 + 24) + 'px'
    : '';
}

function dopasujTekstKafli() {
  var lista = document.querySelector('.lista');
  if (!lista) return;
  var linie = lista.querySelectorAll('.kafel .nazwa b, .kafel .nazwa span');
  var pomiary = [];
  var i, p;
  for (i = 0; i < linie.length; i++) linie[i].style.fontSize = '';
  lista.classList.add('pomiar');
  for (i = 0; i < linie.length; i++) {
    /* r90: każda linia ma WŁASNY rozmiar bazowy (b = klucz sortowania
     * 1,04rem, span = 0,84rem) — zapisujemy go per linia. */
    pomiary.push({ el: linie[i], naturalna: linie[i].scrollWidth,
                   px: parseFloat(getComputedStyle(linie[i]).fontSize), ogniwa: 0 });
  }
  /* r88: podwójne nazwiska („Zawadzka-Michalska") — łamią się PO MYŚLNIKU,
   * więc to ogniwo, nie cały wyraz, decyduje o szerokości. Szerokość
   * najdłuższego ogniwa mierzymy w tej samej fazie pomiarowej (synchronicznie,
   * textContent przywracany zanim zdejdzie .pomiar — bez repaintu). */
  for (i = 0; i < pomiary.length; i++) {
    p = pomiary[i];
    var tekst = p.el.textContent;
    if (tekst.indexOf('-') === -1) continue;
    var najszersze = 0, czesci = tekst.split('-');
    for (var j = 0; j < czesci.length; j++) {
      if (!czesci[j]) continue;
      p.el.textContent = czesci[j] + (j < czesci.length - 1 ? '-' : '');
      if (p.el.scrollWidth > najszersze) najszersze = p.el.scrollWidth;
    }
    p.el.textContent = tekst;
    p.ogniwa = najszersze;
  }
  lista.classList.remove('pomiar');

  /* r89 (uwaga Tomka: „w 0.7.25 nie widzę tego zwężenia" — telefon ≤409px
   * nie zmienia nic, bo 4. kolumna przy stałych 94px wymaga ≥410px):
   * minimum kolumny jest LICZONE POD SKŁAD, nie pod najgorsze hipotetyczne
   * nazwisko. Najszersza linia, która MUSI się zmieścić w jednym wierszu
   * (podwójne liczone najdłuższym ogniwem), wyznacza --kafel-min tak,
   * żeby schodzi do podłogi czytelności (MIN_CZCIONKA_KAFLA), nigdy
   * pod nią. Klamp [80, 94]: 80px = najwęższa sensowna kolumna (krótkie
   * nazwiska → 4. kolumna na każdym telefonie, 8. na desktopie), 94px =
   * zachowanie r88 dla składów z szerokim 13-znakowym nazwiskiem — więc
   * adaptacja NIGDY nie daje mniej kolumn niż r88. Potwory (19 znaków)
   * nie sterują siatką: i tak łamią się w bazowej czcionce (r40), więc
   * ich widełki ścina górny klamp. Skład się zmienia (nowy zawodnik,
   * filtr grupy) → siatka przelicza się sama — to celowe: każdy widok
   * (grupa, wyszukiwanie) dostaje najgęstszy bezpieczny rząd. */
  var najwiecej = 0;
  for (i = 0; i < pomiary.length; i++) {
    p = pomiary[i];
    /* r90: potrzebną szerokość liczymy PER LINIA (każda ma inny bazowy
     * rozmiar): ile pikseli zajęłaby przy podłodze czytelności. Wynik jest
     * NIEZALEŻNY od bazy — nazwisko potrzebuje tyle samo px przy 11,5px,
     * czy bazą jest 15,2, czy 16,6 — więc podział linii na rozmiary NIE
     * rusza szerokości siatki; pilnujemy tylko, by wymiar wziąć od tej
     * linii, która naprawdę jest najszersza (r89 brało jedną bazową
     * dla wszystkich). */
    var potrzebna = (p.ogniwa || p.naturalna) * MIN_CZCIONKA_KAFLA / p.px;
    if (potrzebna > najwiecej) najwiecej = potrzebna;
  }
  var minKolumny = Math.max(80, Math.min(94, najwiecej + 12));
  lista.style.setProperty('--kafel-min', minKolumny + 'px');
  void lista.offsetWidth;   // siatka musi się przełożyć, ZANIM czytamy nowe szerokości

  for (i = 0; i < pomiary.length; i++) {
    p = pomiary[i];
    p.dostepna = p.el.clientWidth;   // świeża, po przeliczeniu --kafel-min
    /* r90: RÓWNOŚĆ też musi iść w ścieżkę kurczenia — scrollWidth i
     * clientWidth są zaokrąglane do całych pikseli, więc naturalna ==
     * dostepna bywa złudą (realnie tekst wystaje o ułamek px → łamanie
     * w środku słowa; pomiar na prawdziwym składzie: „Kędzlerawski"
     * i „Bartoszewicz" na 390px). Kurczymy z tym samym 1px zapasu,
     * którego używa formuła poniżej. */
    if (p.naturalna <= p.dostepna - 1) continue;
    var px = p.px;   // r90: bazowy rozmiar TEJ linii
    /* r88 (uwaga Tomka: „podwójne nazwiska powinny być w kafelkach
     * z trzema wierszami"): „Zawadzka-Michalska" NIE ściskamy do 11,5px,
     * żeby upchnąć ją w jednym wierszu — łamie się po myślniku, kafel
     * rośnie do 3 wierszy, ale obie części lecą PEŁNĄ czcionką (czy-
     * telność > zwartość). Kurczymy rozmiar tylko, gdy samo ogniwo
     * (np. „Konstantynowicz-") jest szersze od kafla — i to od naj-
     * dłuższego ogniwa, nie od całego wyrazu, żeby nie łamać w słowie. */
    if (p.ogniwa) {
      if (p.ogniwa <= p.dostepna) continue; // łamie się po myślniku, pełna czcionka
      var doceloweOgniwo = Math.floor(px * (p.dostepna - 1) / p.ogniwa * 10) / 10;
      if (doceloweOgniwo >= MIN_CZCIONKA_KAFLA) p.el.style.fontSize = doceloweOgniwo + 'px';
      continue;
    }
    // 1 px zapasu: scrollWidth jest zaokrąglany do całego piksela
    var docelowy = Math.floor(px * (p.dostepna - 1) / p.naturalna * 10) / 10;
    if (docelowy >= MIN_CZCIONKA_KAFLA) p.el.style.fontSize = docelowy + 'px';
  }
}

function ustawSortowanie(w) {
  S.sortowanie = w;
  try { localStorage.setItem('sortowanie', w); } catch (ign) {}
  renderuj();
}

function aktualizujLicznik() {
  var el = document.querySelector('.licznik');
  if (!el) return;
  /* r39: pill = MONITOR OBECNOŚCI „X/Y obecnych" — lewa liczba = stan
   * ustawiony lokalnie (natychmiast: tap +1, trzy tapy −1), prawa =
   * potwierdzone przez arkusz. Klasa „leci" (granat) gdy coś w locie/
   * kolejce. R38 liczyło transakcje sesji — skasowane; liczby są teraz
   * po WSZYSTKICH zawodnikach dnia, więc filtr szukaj/grupy ich nie
   * zmienia (aktualizacja po filtrze zostaje dla spójności). */
  var m = monitorPrzesylania();
  el.textContent = monitorTekst();
  el.title = 'Obecni ustawieni (kafle: tap +1, trzy tapy −1) / potwierdzone zapisem w arkuszu. Równe liczby = wszystko przesłane.';
  if (m.wisi) el.classList.add('leci'); else el.classList.remove('leci');
}

/* ------------------------------------------------ r70: moduł Raporty ---
 *
 * Zamówienie Tomka (runda 70): tabela obecności CAŁEGO miesiąca (wiersze
 * = osoby, kolumny = dni) — widoczna TYLKO dla roli admin (kolumna „Rola"
 * w Biala_lista; dajStan dokleja rola). Zakładka w topbarze głównego
 * widoku + przyciski w stopkach renderowane tylko dla admina — to
 * KOSMETYKA; prawdziwy zamek siedzi w akcji dajRaport po stronie serwera
 * (bez roli → BRAK_DOSTEPU + RAPORT_ODMOWA w Logu).
 * Tygodnie: NUMER TYGODNIA W ROKU wg ISO 8601 (r71, uwaga Tomka:
 * „tydzień roku, nie kolejny" — grudzień 2026 = T49…T53), kolumny = TYLKO
 * dni z zanotowaną obecnością (r71, propozycja Tomka — dni bez treningu
 * nie rozpychają tabeli). Miesiące przeszłe czyta serwer z Archiwum
 * (Obecnosci + Archiwum w merge — zamiatanie ~3:00 nie robi dziury
 * w pierwszym dniu miesiąca).
 */

/** Otwiera widok raportów; r73: ZAWSZE pobiera świeży raport z serwera.
 *  Buforowanie („pobieraj tylko gdy nie ma / inny miesiąc") pokazywało
 *  STARE dane: powrót do Raportów z Obecności — po kasowaniu czy dodaniu
 *  obecności po drodze — rysował zapamiętane sumy aż do pełnego
 *  przeładowania strony (zgłoszenie Tomka 7.12.2026). Raport to jeden
 *  mały arkusz miesięczny, więc pobór przy KAŻDYM wejściu w widok nic
 *  nie kosztuje, a spinner „Ładuję raport…" (jak przy zmianie miesiąca)
 *  mówi wprost, że dane lecą z serwera. Guard raportLaduje = podwójny
 *  klik nie dubluje żądania; bez argumentu odświeżamy WYBRANY miesiąc
 *  (S.raport.miesiac), nie bieżący. */
function otworzRaporty(miesiac) {
  S.trybRaporty = true;
  if (!S.raportLaduje) {
    wczytajRaport(miesiac || (S.raport && S.raport.miesiac) || '');
  }
  renderuj();
}

/** Pobiera raport miesiąca (brak = bieżący po stronie serwera) i przerysowuje. */
function wczytajRaport(miesiac) {
  S.raportLaduje = true;
  S.raportBlad = '';
  renderuj();
  wywolaj('dajRaport', { token: TOKEN, miesiac: miesiac || '' }, function (e, w) {
    S.raportLaduje = false;
    if (e) { S.raportBlad = 'Błąd połączenia (' + e.message + ') — spróbuj ponownie.'; renderuj(); return; }
    if (!w || w.ok !== true) {
      // bez roli admin po stronie serwera — chowamy zakładkę (rola znikła
      // np. po edycji arkusza) i mówimy wprost, czego brakuje
      if (w && w.blad === 'BRAK_DOSTEPU') S.stan.rola = '';
      S.raportBlad = (w && w.blad === 'BRAK_DOSTEPU')
        ? 'Brak dostępu do raportów — wymagana rola administratora (dopisek „admin" w Biala_lista w arkuszu).'
        : String((w && (w.opis || w.blad)) || 'nieznany błąd');
      renderuj();
      return;
    }
    S.raport = w;
    renderuj();
  });
}

/** „RRRR-MM" → „grudzień 2026" (etykieta selektora i tytuł tabeli). */
function nazwaMiesiaca(m) {
  var nazwy = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec',
    'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
  var czesci = String(m || '').split('-');
  var nr = Number(czesci[1]);
  return (nazwy[nr - 1] || String(m)) + (czesci[0] ? ' ' + czesci[0] : '');
}

/* r74: tu była stopka wydruku („Wydrukowano: …" + znacznikWydruku
 * i beforeprint). r75 (uwaga Tomka: treść pchana na drugą stronę
 * „nie powinno w ogóle być na wydruku") — USUNIĘTA w całości:
 * na papierze zostaje TYLKO tytuł i tabela. */

/** r75: wydruk raportu ZAWSZE na jedną stronę A4 (uwaga Tomka: „wydruk
 *  ma ciągle dwie strony — druga strona zawierająca 4 wiersze musi
 *  zostać usunięta z wydruku"). Mierzy wysokość tego, co pójdzie na
 *  papier (głowica + tabela), i gdy się nie mieści,
 *  POMNIEJSZA SKALĘ CZCIONKI TABELI (--wydruk-skala-czcionki;
 *  @media print w index.html aplikuje ją do .raport-tabela).
 *
 *  r78: SKALA CZCIONKI zamiast ZOOM (decyzja po połowie dnia walki
 *  z patologią fragmentacji Chromiuna): przy „zoom" na .raporty-lista
 *  ostatni wiersz tabeli spadał na stronę 2 NIEMONOTONICZNIE —
 *  na IDENTYCZNEJ treści zoom 0.8929 dawał 2 strony, a 0.8956
 *  jedną (!), powtarzalnie na świeżej przeglądarce, losowo w sesji;
 *  żadna forma linii meta w przepływie (osobny blok, flex, caption,
 *  wiersz thead, pudełko absolutne) ani zdejmowanie reguł r74
 *  (tr{break-inside:avoid}, tfoot) tego nie unikało. Skala font-size
 *  zmienia PRAWDZIWY rozkład — paginacja widzi rzeczywiste wysokości
 *  i dzieli strony poprawnie, a zoom w wydruku nie występuje wcale.
 *
 *  Budżet = 950 px (obszar kartki 1047 px, realny silnik ~1039 —
 *  zapas na różnice wersji/subpiksele). Skalowana jest TYLKO tabela
 *  (głowica ma stały rozmiar); px paddingy komórek
 *  się nie skalują, dlatego pętla ma 8 obrotów (_ITERACYJNIE_,
 *  jak dotąd: próbka mierzy się z APLIKOWANĄ skalą, pomiar sam
 *  się naprawia).
 *  Próbka: klon .raporty-lista o szerokości kartki (190 mm) z ręcznie
 *  powtórzonymi nadpisaniami z @media print (klon żyje w stylach
 *  ekranu). Wołane przed KAŻDYM drukiem: przyciskiem „Drukuj / PDF"
 *  oraz z beforeprint (Ctrl+P / menu przeglądarki). */
function dopasujWydruk() {
  var lista = document.querySelector('.raporty-lista');
  if (!lista || !lista.querySelector('.raport-tabela')) return;   // nie w widoku raportów / pusty miesiąc
  var probka = lista.cloneNode(true);
  /* kontener pomiaru = kartka: 190 mm szerokości, poza ekranem */
  probka.style.cssText += 'position:absolute;left:-9999px;top:0;width:190mm;max-width:none;margin:0;visibility:hidden;';
  /* nadpisania ekranowe → wydrukowe (klon ma klasy ekranowe) */
  var banery = probka.querySelectorAll('.baner-wersji, .baner-aktualizacji, .ponow, .toast-info');
  for (var i = 0; i < banery.length; i++) banery[i].style.display = 'none';
  var otoczka = probka.querySelector('.tabela-otoczka');
  if (otoczka) otoczka.style.cssText += 'overflow:visible;border:none;border-radius:0;background:#fff;';
  var tabela = probka.querySelector('.raport-tabela');
  if (tabela) tabela.style.width = '100%';
  var komorki = probka.querySelectorAll('.osoba');
  for (var j = 0; j < komorki.length; j++)
    komorki[j].style.cssText += 'position:static;background:#fff;box-shadow:none;min-width:0;max-width:none;overflow:visible;';
  var waskie = probka.querySelectorAll('th.dzien, .suma');
  for (var k = 0; k < waskie.length; k++) waskie[k].style.minWidth = '0';
  /* r76: głowica wydruku (logo + tytuł) — powtórz nadpisania
   * z @media print, żeby pomiar mierzył ją jak na papierze
   * (na ekranie logo jest niewidoczne) */
  var naglowek = probka.querySelector('.naglowek-wydruku');
  if (naglowek) {
    /* r76: głowica (logo + tytuł) jak na papierze; r78: logo 7 mm
     * („h-50%, x-50%") + linia meta NAD głowicą (standalone, j.w.) */
    naglowek.style.cssText += 'display:flex;align-items:center;gap:4mm;margin:0 0 8px;';
    var logoP = naglowek.querySelector('img');
    if (logoP) logoP.style.cssText += 'display:block;height:7mm;width:7mm;';   // r78: 50% (było 14 mm)
    var tytulP = naglowek.querySelector('.raport-tytul');
    if (tytulP) tytulP.style.cssText += 'margin:0;font-size:1.25rem;';
  }
  document.body.appendChild(probka);
  /* r78: SKALA CZCIONKI zamiast ZOOM (r75). Patologia fragmentacji
   * Chromiuna była ZOOM-specyficzna: przy „zoom" na .raporty-lista
   * ostatni wiersz tabeli spadał na stronę 2 NIEMONOTONICZNIE
   * (przy tej samej treści 0.8929 = 2 strony, 0.8956 = 1 strona!),
   * powtarzalnie na świeżej przeglądarce, losowo w sesji — i ŻADNA
   * forma linii meta w przepływie tego nie unikała. font-size
   * zmienia PRAWDZIWY rozkład: paginacja widzi rzeczywiste wysokości
   * i dzieli strony poprawnie (jak przed r75). Skalujemy TYLKO
   * tabelę (głowica/meta mają stały rozmiar); iteracja proporcjonalna
   * jak dotąd — px paddingy komórek się nie skalują, dlatego
   * więcej obrotów pętli. Budżet 950 px (obszar 1047 px) zostaje
   * jako bezpiecznik na subpiksele. */
  var maxH = 950;
  var f = 1;                       // skala czcionki tabeli (1 = .74rem, naturalna)
  for (var n = 0; n < 8; n++) {
    tabela.style.fontSize = (0.74 * f) + 'rem';
    var hz = probka.getBoundingClientRect().height;
    if (hz <= maxH || f < 0.3) break;
    f = f * maxH / hz;
  }
  document.body.removeChild(probka);
  document.documentElement.style.setProperty('--wydruk-skala-czcionki',
      f >= 0.999 ? '' : (0.74 * f).toFixed(4) + 'rem');
}
window.addEventListener('beforeprint', dopasujWydruk);   // r75: Ctrl+P też dostaje świeży zoom

/* r78 (zgłoszenie Tomka: po „Drukuj / PDF" „nie ma łatwej drogi powrotu
 * — istnieje anuluj, ale to może być nieintuicyjne"): gdy okno
 * drukowania się zamyka (druk LUB „Anuluj" — oba bezpieczne, nic
 * w aplikacji się nie gubi), aplikacja wita z powrotem i wskazuje
 * drogę do listy obecności. */
window.addEventListener('afterprint', function () {
  var a4 = document.getElementById('toast-a4');
  if (a4) a4.classList.remove('pokaz');   // toast „papier A4" zagrał już swoją rolę
  if (!document.body.classList.contains('widok-raportow')) return;
  toastPowrotZDruku();
});

/** Widok Raporty: topbar (tytuł + wybór miesiąca + Drukuj + powrót),
 *  tabela, stopka. r74: klasa body .widok-raportow włącza styl wydruku
 *  (patrz @media print w index.html) — TYLKO w tym widoku. */
function renderujRaporty(app) {
  document.body.classList.add('widok-raportow');
  var r = S.raport;
  app.innerHTML =
    '<div class="topbar">' +
      '<div class="rzad1">' +
        '<span class="licznik" title="Raport obecności — miesięczny (tylko dla administratorów)">Raporty</span>' +
        '<select id="raport-miesiac" class="raport-miesiac" aria-label="Miesiąc raportu"' +
          (S.raportLaduje ? ' disabled' : '') + '>' +
          (r && r.miesiace && r.miesiace.length
            /* r78 (prośba Tomka: „posortować odwrotnie niż jest"):
             * miesiące OD NAJNOWSZEGO u góry — backend daje rosnąco
             * (Object.keys().sort()), dotąd lista zaczynała się od
             * najstarszego; teraz bieżący miesiąc jest pierwszą
             * opcją, kciuk nie biega na koniec listy. */
            ? r.miesiace.slice().reverse().map(function (m) {
                return '<option value="' + esc(m) + '"' + (m === r.miesiac ? ' selected' : '') + '>' + esc(nazwaMiesiaca(m)) + '</option>';
              }).join('')
            : '<option value="">…</option>') +
        '</select>' +
        /* r74: Drukuj / PDF — otwiera okno drukowania (w nim „Zapisz jako
         * PDF" daje plik); na telefonie sama ikona (.lbl-tb chowa tekst),
         * jak sąsiad „Obecność". Na papierze topbar i tak znika (@media
         * print), więc przycisk się NIE wydrukuje.
         * r78 (zgłoszenie Tomka): kliknięcie PRZED załadowaniem danych
         * otwierało okno wydruku, które „nigdy nie pobierze danych,
         * bo nie wie, z jakiego okresu" — teraz przycisk NIEAKTYWNY,
         * dopóki raport stoi na ekranie (ładowanie / błąd / brak
         * danych); drugie zabezpieczenie w obsłudze kliknięcia. */
        '<button class="btn-ikona" id="btn-raport-drukuj" title="Wydruk / zapis PDF raportu (A4 pion, czarno-biały)"' +
          (S.raportLaduje || S.raportBlad || !r ? ' disabled' : '') + '>' + IKONY.drukuj + '<span class="lbl-tb">Drukuj / PDF</span></button>' +
        '<button class="btn-ikona" id="btn-obecnosc" title="Powrót do listy obecności">' + IKONY.obecnosc + '<span class="lbl-tb">← Obecność</span></button>' +
      '</div>' +
    '</div>' +
    '<div class="lista raporty-lista" style="display:block">' +
      banerWersji() +
      banerPauzy() +
      banerAktualizacji() +
      (S.raportBlad
        ? '<p class="oplucie" style="color:var(--blad)">Raport niedostępny: ' + esc(S.raportBlad) + '</p>'
        : '') +
      (S.raportLaduje
        ? '<div class="ekran-pelny"><div class="spinner"></div><p>Ładuję raport…</p></div>'
        : (r && !S.raportBlad ? raportTabela(r) : '')) +
      /* r74: tu była stopka WYDRUKU (adres strony + „Wydrukowano").
       * r75: USUNIĘTA — na wydruku zostaje TYLKO tytuł i tabela
       * (uwaga Tomka: ta treść nie powinna być w ogóle na wydruku). */
    '</div>' +
    '<div class="stopka">' +
      '<div class="wiersz">' +
        '<button id="stopka-obecnosc">' + IKONY.obecnosc + 'Obecność</button>' +
        '<button id="stopka-czlonkowie">' + IKONY.czlonkowie + 'Członkowie</button>' +
        '<button class="on" id="stopka-raporty">' + IKONY.raporty + 'Raporty</button>' +
        '<button id="stopka-dzwiek" class="stopka-dzwiek' + (S.dzwiek ? '' : ' wylaczony') + '" title="Dźwięk tapnięcia: ' +
          (S.dzwiek ? 'włączony' : 'wyłączony') + '" aria-label="Dźwięk tapnięcia">' + (S.dzwiek ? IKONY.dzwiek : IKONY.cisza) + '</button>' +
        '<button id="stopka-temat" class="stopka-temat" title="Tryb nocny: ' +
          (S.temat === 'noc' ? 'włączony' : 'wyłączony') + '" aria-label="Tryb nocny">' + (S.temat === 'noc' ? IKONY.ksiezyc : IKONY.slonce) + '</button>' +
      '</div>' +
      '<p class="wersja">' + esc(S.stan.email) + ' · strona ' + WERSJA_UI + ' · serwer ' + esc(S.stan.wersja || '?') +
        ' · <button class="link-wyloguj" id="stopka-wyloguj" title="Zakończ sesję na tym urządzeniu">Wyloguj</button></p>' +
    '</div>';
  podpinzRaporty();
}

/** Numer tygodnia w ROKU wg ISO 8601 (r71, uwaga Tomka: „tydzień roku,
 *  nie numer kolejny"): tygodnie pon–nd, tydzień 1 = ten z pierwszym
 *  czwartkiem roku. Rachuba UTC — przy lokalnych datach zmiana czasu
 *  (mar/paź) przekłamałaby wynik o 1 godzinę, a z nią czasem numer
 *  tygodnia. Zwraca {nr, rok}: rok TYGODNIA (31.12 może być w T1
 *  roku następnego, 1.01 w T53 poprzedniego — tooltip mówi wprost). */
function tydzienRoku(rok, miesiac, dzien) {
  var d = new Date(Date.UTC(rok, miesiac - 1, dzien));
  var czw = new Date(d.getTime());
  czw.setUTCDate(czw.getUTCDate() + 4 - (czw.getUTCDay() || 7)); // czwartek tygodnia
  var sty = new Date(Date.UTC(czw.getUTCFullYear(), 0, 1));
  return { nr: Math.ceil(((czw - sty) / 86400000 + 1) / 7), rok: czw.getUTCFullYear() };
}

/** Tabela raportu: pasy tygodni (NUMER TYGODNIA ROKU, ISO) nad dniami,
 *  ✓ w dniu obecności, Σ per osoba + wiersz „Obecnych" per dzień
 *  (frekwencja treningu). r71 (propozycja Tomka): kolumny TYLKO dla dni
 *  z zanotowaną obecnością — miesiąc bez ani jednej obecności dostaje
 *  komunikat zamiast pustej tabeli. Sortowanie jak wszędzie
 *  (S.sortowanie: imię ⇄ nazwisko — ten sam porównywacz co w Członkach). */
function raportTabela(r) {
  var osoby = (r.osoby || []).slice().sort(function (a, b) {
    return S.sortowanie === 'nazwisko'
      ? a.nazwisko.localeCompare(b.nazwisko, 'pl') || a.imie.localeCompare(b.imie, 'pl')
      : a.imie.localeCompare(b.imie, 'pl') || a.nazwisko.localeCompare(b.nazwisko, 'pl');
  });
  // dni z zanotowaną obecnością (dajRaport zwraca w r.dni wyłącznie
  // niepuste dni, ale nie ufamy i pilnujemy .length)
  var dni = Object.keys(r.dni || {}).filter(function (d) {
    return !!(r.dni[d] && r.dni[d].length);
  }).map(Number).sort(function (a, b) { return a - b; });

  if (!dni.length) {
    /* r76 (prośba Tomka: „wkomponuj do wydruku logo — zgodnie
     * z zasadami estetyki i kompozycji"): głowica wydruku
     * (letterhead) — logo klubu z lewej, tytuł w pionowym środku
     * obok niego. Na EKRANIE logo niewidoczne (tytuł jak dotąd);
     * ożywa dopiero w @media print (index.html). Ten sam plik
     * co na logowaniu (logo.png — po ?v= wchodzi z cache). */
    return '<div class="naglowek-wydruku">' +
        '<img class="logo-wydruku" src="logo.png?v=' + WERSJA_UI + '" alt="Logo KTS Gliwice">' +
        '<h2 class="raport-tytul">Obecność — ' + esc(nazwaMiesiaca(r.miesiac)) + '</h2>' +
      '</div>' +
      '<p class="oplucie">Brak zanotowanych obecności w tym miesiącu — wybierz inny z listy.</p>';
  }

  // pasy tygodni: sąsiednie pokazane dni z tego samego tygodnia ROKU
  // (ISO) łączą się w jeden pas; tytuł = tydzień/rok + wypisane dni
  var czesci = String(r.miesiac || '').split('-');
  var pasy = [];
  dni.forEach(function (d) {
    var t = tydzienRoku(Number(czesci[0]), Number(czesci[1]), d);
    if (pasy.length && pasy[pasy.length - 1].nr === t.nr) {
      pasy[pasy.length - 1].dni.push(d);
    } else {
      pasy.push({ nr: t.nr, rok: t.rok, dni: [d] });
    }
  });

  // r80: pierwszy pokazany dzień każdego pasa tygodnia — na tej kolumnie
  // wydruk rysuje GRANICĘ tygodnia (klasa .pocz-tydz, patrz @media print
  // w index.html). Początki tygodni wypadają w różnych miesiącach na
  // różnych dniach, więc czysty CSS (nth-child) by nie wystarczył.
  var poczatki = {};
  pasy.forEach(function (t) { poczatki[t.dni[0]] = 1; });

  // r81: domknięcie ramy bloku dni — ostatni pokazany dzień; na jego
  // prawej krawędzi wydruk rysuje pogrubioną linię PRZED kolumną Σ
  // (klasa .przed-suma, symetryczna do granic tygodni z lewej)
  var ostatniDzien = dni[dni.length - 1];

  var wiersze = osoby.map(function (o) {
    var suma = 0;
    var komorki = '';
    dni.forEach(function (d) {
      var jest = !!(r.dni[String(d)] && r.dni[String(d)].indexOf(o.id) !== -1);
      if (jest) suma++;
      var klasy = (poczatki[d] ? ' pocz-tydz' : '') + (d === ostatniDzien ? ' przed-suma' : '');
      komorki += jest
        ? '<td class="jest' + klasy + '" title="' + esc(o.imie + ' ' + o.nazwisko) + ' · ' + r.miesiac + '-' + (d < 10 ? '0' + d : d) + '">✓</td>'
        : '<td' + (klasy ? ' class="' + klasy.trim() + '"' : '') + '></td>';
    });
    return '<tr' + (o.aktywny ? '' : ' class="nieaktywny"') + '>' +
      '<th class="osoba"><b>' + (S.sortowanie === 'nazwisko'
        ? esc(o.nazwisko + ' ' + o.imie)
        : esc(o.imie + ' ' + o.nazwisko)) + '</b></th>' +
      komorki + '<td class="suma">' + suma + '</td></tr>';
  }).join('');

  var komorkiDni = dni.map(function (d) {
    return '<th class="dzien' + (poczatki[d] ? ' pocz-tydz' : '') + (d === ostatniDzien ? ' przed-suma' : '') + '" scope="col">' + d + '</th>';
  }).join('');
  var komorkiStopki = '';
  var sumaMiesiaca = 0;
  dni.forEach(function (d) {
    var ileDnia = (r.dni[String(d)] && r.dni[String(d)].length) || 0;
    sumaMiesiaca += ileDnia;
    komorkiStopki += '<td class="suma' + (poczatki[d] ? ' pocz-tydz' : '') + (d === ostatniDzien ? ' przed-suma' : '') + '">' + (ileDnia || '') + '</td>';
  });
  /* r80: każdy pas tygodnia też z granicą (spójna linia pionowa
   * od thead do tfoot); r81: OSTATNI pas domyka ramę przed Σ */
  var pasyTygodni = pasy.map(function (t, i) {
    return '<th class="tydzien pocz-tydz' + (i === pasy.length - 1 ? ' przed-suma' : '') + '" scope="colgroup" colspan="' + t.dni.length +
      '" title="Tydzień ' + t.nr + '/' + t.rok + ' (dni: ' + t.dni.join(', ') + ')">T' + t.nr + '</th>';
  }).join('');

  /* r76: głowica wydruku (logo + tytuł) — j.w. (kompozycja letterhead);
   * r78: logo 7 mm („h-50%", „x-50%"). [r79: linia meta (nazwa ← |
   * czas →) USUNIĘTA — dublowała SYSTEMOWĄ linię okna drukowania
   * (data + tytuł strony); Tomek: „nie ma sensu, aby były dwie linie
   * o praktycznie identycznej treści — jedną trzeba usunąć".
   * Systemowej nie da się zdjąć ze strony, więc usunięta została
   * nasza; znacznik czasu i nazwa zostają w nagłówku systemowym
   * drukarki/przeglądarki.] */
  return '<div class="naglowek-wydruku">' +
      '<img class="logo-wydruku" src="logo.png?v=' + WERSJA_UI + '" alt="Logo KTS Gliwice">' +
      '<h2 class="raport-tytul">Obecność — ' + esc(nazwaMiesiaca(r.miesiac)) + '</h2>' +
    '</div>' +
    '<div class="tabela-otoczka"><table class="raport-tabela" aria-label="Obecności w ' + esc(nazwaMiesiaca(r.miesiac)) + '">' +
      '<thead><tr>' +
        '<th class="osoba" rowspan="2" scope="col">Osoba</th>' + pasyTygodni +
        '<th class="suma" rowspan="2" scope="col" title="Suma obecności w miesiącu">Σ</th>' +
      '</tr>' +
      '<tr>' + komorkiDni + '</tr></thead>' +
      '<tbody>' + (wiersze ||
        '<tr><td class="pusto" colspan="' + (dni.length + 2) + '">Brak osób do pokazania w tym miesiącu.</td></tr>') + '</tbody>' +
      /* [r78: „Obecnych" WRÓCIŁ do tfoot — epizod z ostatnim wierszem
       * w tbody (próba ominięcia patologii fragmentacji) okazał się
       * ślepą uliczką: winnym był OSOBNY blok meta przed głowicą,
       * nie tfoot; przywrócono układ r74/r77.] */
      '<tfoot><tr><th class="osoba">Obecnych</th>' + komorkiStopki +
        '<td class="suma">' + sumaMiesiaca + '</td></tr></tfoot>' +
    '</table></div>';
}

/** r77 (zgłoszenie Tomka: w Chrome na Androidzie okno drukowania
 *  podpowiada format „letter" — „przypominam, że musi być A4, bo
 *  jestem w Europie"): przypomnienie NA EKRANIE przy wydruku.
 *  Ze strony NIE da się ustawić domyślnego papieru okna drukowania:
 *  dla FIZYCZNEJ drukarki to ustawienie samej drukarki/sterownika
 *  (to ona raportuje swój domyślny nośnik), a dla „Zapisz jako PDF"
 *  Chrome bierze wymiar kartki z @page — r77 przenosi @page A4 na
 *  poziom bazowy arkusza (index.html), żeby czytała ją też androidowa
 *  ścieżka druku. Co zostaje po naszej stronie: ten toast (czysto
 *  ekranowy — w @media print .toast-info = display:none, więc
 *  na papierze go nigdy nie będzie) i gwarancja JEDNEJ strony także
 *  na papierze Letter: budżet sondy 950 px < ~980 px treści Letter
 *  (279,4 mm − 2×10 mm marginesów), gdyby systemowy domyślny
 *  jednak się przemknął, wydruk nie rozjedzie się na dwie strony. */
function toastFormatA4() {
  var el = document.getElementById('toast-a4');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast-a4';
    el.className = 'toast-info';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.style.bottom = '20px';
  el.textContent = 'Papier wydruku: A4. Jeśli okno drukowania podpowiada „Letter”, przełącz na A4 — wybór zapamięta się dla tej drukarki.';
  el.classList.add('pokaz');
  if (TIMER_TOASTU_A4) clearTimeout(TIMER_TOASTU_A4);
  TIMER_TOASTU_A4 = setTimeout(function () { el.classList.remove('pokaz'); }, 7000);
}

/** r78: toast powrotu z okna drukowania („łatwa droga powrotu" —
 *  zgłoszenie Tomka: „istnieje anuluj, ale to może być nieintuicyjne").
 *  Pokazuje się po zamknięciu okna drukowania (druk LUB „Anuluj"
 *  — oba bezpieczne, nic w aplikacji się nie gubi) i wskazuje
 *  przycisk powrotu do listy obecności. Czysto ekranowy. */
function toastPowrotZDruku() {
  var el = document.getElementById('toast-powrot');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast-powrot';
    el.className = 'toast-info';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.style.bottom = '20px';
  el.textContent = 'Jesteś z powrotem w aplikacji — nic się nie zgubiło. Do listy obecności wraca przycisk „← Obecność”.';
  el.classList.add('pokaz');
  if (TIMER_TOASTU_POWROT) clearTimeout(TIMER_TOASTU_POWROT);
  TIMER_TOASTU_POWROT = setTimeout(function () { el.classList.remove('pokaz'); }, 7000);
}

/** Słuchacze widoku Raporty (wzorzec podpinzCzlonkow). */
function podpinzRaporty() {
  var wyb = document.getElementById('raport-miesiac');
  if (wyb) wyb.addEventListener('change', function () { wczytajRaport(this.value); });
  var drukuj = document.getElementById('btn-raport-drukuj');   // r74
  if (drukuj) drukuj.addEventListener('click', function () {
    /* r78: gdyby klik przyszedł mimo nieaktywnego przycisku (stary
     * DOM w locie) — nie otwieramy okna drukowania „w próżnię" */
    if (S.raportLaduje || S.raportBlad || !S.raport) return;
    dopasujWydruk();    // r75: zmieść wydruk na jednej stronie TUŻ przed oknem
    toastFormatA4();    // r77: „papier A4" — Android/system bywa uparty
    window.print();
  });
  var ob = document.getElementById('btn-obecnosc');
  if (ob) ob.addEventListener('click', function () {
    S.trybRaporty = false; S.szukane = ''; renderuj();
  });
  document.getElementById('stopka-obecnosc').addEventListener('click', function () {
    S.trybRaporty = false; S.trybCzlonkowie = false; S.szukane = ''; renderuj();
  });
  document.getElementById('stopka-czlonkowie').addEventListener('click', function () {
    S.trybRaporty = false; S.trybCzlonkowie = true; S.szukane = ''; renderuj();
  });
  // „Raporty" w stopce = odświeżenie bieżącego miesiąca
  document.getElementById('stopka-raporty').addEventListener('click', function () {
    wczytajRaport(S.raport ? S.raport.miesiac : '');
  });
  var przDzwiek = document.getElementById('stopka-dzwiek');
  if (przDzwiek) przDzwiek.addEventListener('click', przelaczDzwiek);
  var przTemat = document.getElementById('stopka-temat');
  if (przTemat) przTemat.addEventListener('click', przelaczMotyw);
  var przWyloguj = document.getElementById('stopka-wyloguj');
  if (przWyloguj) przWyloguj.addEventListener('click', function () { wyloguj(); });
}

function podpinzCzlonkow() {
  var sz = document.getElementById('szukaj-czlonkowie');
  if (sz) sz.addEventListener('input', function () {
    S.szukane = this.value;
    var sortImie = S.sortowanie !== 'nazwisko';
    var wszyscy = S.stan.zawodnicy.slice().sort(function (a, b) {
      return sortImie
        ? a.imie.localeCompare(b.imie, 'pl') || a.nazwisko.localeCompare(b.nazwisko, 'pl')
        : a.nazwisko.localeCompare(b.nazwisko, 'pl') || a.imie.localeCompare(b.imie, 'pl');
    });
    var html = wszyscy.filter(function (z) {
      if (!S.szukane) return true;
      var s = S.szukane.toLowerCase();
      return (z.imie + ' ' + z.nazwisko).toLowerCase().indexOf(s) !== -1;
    }).map(function (z) {
      /* r75: filtr szukajki przerysowuje wiersze — TEN SAM wzór co
       * renderujCzlonkow (grupa i „dołączył" ukryte, ur./NIEAKTYWNY
       * zostają). Przy okazji koniec niespójności: wersja z filtra
       * dotąd w ogóle nie pokazywała „ur." — teraz obie identyczne. */
      var drobiazgi = [];
      if (z.ur) drobiazgi.push('ur. ' + formatujDate(z.ur) + ' (' + wiek(z.ur) + ' l.)');
      if (!z.aktywny) drobiazgi.push('NIEAKTYWNY');
      return '<div class="wiersz-czlonka' + (z.aktywny ? '' : ' nieaktywny') + '" data-id="' + esc(z.id) + '">' +
        '<div class="dane"><b>' + (S.sortowanie === 'nazwisko'
          ? esc(z.nazwisko + ' ' + z.imie)
          : esc(z.imie + ' ' + z.nazwisko)) + '</b>' +
        (drobiazgi.length ? '<small>' + drobiazgi.join(' · ') + '</small>' : '') + '</div>' +
        '<div class="akcje">' +
          '<button data-akcja="edytuj" data-id="' + esc(z.id) + '">' + IKONY.edytuj + 'Edytuj</button>' +
          '<button data-akcja="przelacz" data-id="' + esc(z.id) + '">' + (z.aktywny ? IKONY.deaktywuj + 'Deaktywuj' : IKONY.aktywuj + 'Aktywuj') + '</button>' +
        '</div></div>';
    }).join('');
    var kontener = document.querySelector('.lista');
    kontener.innerHTML = html + (wszyscy.some(function (z) { return !z.aktywny; })
      ? '<p class="oplucie">Osoby nieaktywne nie pojawiają się na liście obecności; ich historia zostaje.</p>' : '');
    podpinzAkcjeCzlonkow();
  });

  document.getElementById('btn-import').addEventListener('click', function () { modalImportu(); });
  document.getElementById('btn-dodaj').addEventListener('click', function () { modalDodajEdytuj(null); });
  /* r46: 📋 powrót do Obecności w topbarze (stopka leży już na końcu
   * strony — bez tego trzeba by scrollować całą listę członków) */
  document.getElementById('btn-obecnosc').addEventListener('click', function () {
    S.trybCzlonkowie = false; S.szukane = ''; renderuj();
  });
  var przWyloguj = document.getElementById('stopka-wyloguj');
  if (przWyloguj) przWyloguj.addEventListener('click', function () { wyloguj(); });
  document.getElementById('stopka-obecnosc').addEventListener('click', function () {
    S.trybCzlonkowie = false; S.szukane = ''; renderuj();
  });
  var przRaporty = document.getElementById('stopka-raporty');   // r70: Raporty w stopce członków
  if (przRaporty) przRaporty.addEventListener('click', function () {
    S.trybCzlonkowie = false; otworzRaporty();
  });
  var przDzwiek = document.getElementById('stopka-dzwiek');   // r44: 🔊/🔇 też w widoku członków
  if (przDzwiek) przDzwiek.addEventListener('click', przelaczDzwiek);
  var przTemat = document.getElementById('stopka-temat');     // r59: ☀/🌙 też w widoku członków
  if (przTemat) przTemat.addEventListener('click', przelaczMotyw);
  podpinzAkcjeCzlonkow();
}

function podpinzAkcjeCzlonkow() {
  document.querySelectorAll('button[data-akcja]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = this.getAttribute('data-id');
      var akcja = this.getAttribute('data-akcja');
      var z = null;
      S.stan.zawodnicy.forEach(function (x) { if (x.id === id) z = x; });
      if (!z) return;

      if (akcja === 'edytuj') { modalDodajEdytuj(z); return; }

      var nowyStan = !z.aktywny;
      if (nowyStan === false &&
          !confirm('Deaktywować ' + z.imie + ' ' + z.nazwisko + '?\nZniknie z listy obecności, historia zostanie zachowana.')) {
        return;
      }
      wywolaj('przelaczAktywnosc', { token: TOKEN, id: z.id, aktywny: nowyStan }, function (e, w) {
        if (e) { alert('Błąd: ' + e.message); return; }
        if (!w.ok) { obsluzBlad(null, w); return; }
        z.aktywny = nowyStan;
        renderuj();
        // r26: potwierdzenie z arkusza (dajStan może jeszcze nie widzieć
        // zmiany — wtedy by wrócił stary stan i kafel „wskrzesiłby" się)
        odswiezStan(null, 3, function (serwer) {
          var c = null;
          serwer.zawodnicy.forEach(function (x) { if (x.id === z.id) c = x; });
          return c ? c.aktywny === nowyStan : true;
        });
      });
    });
  });
}

/* ------------------------------------------------ logowanie (Google Identity Services) */
/** Zmiana konta / świadome zakończenie sesji: zrywamy token, wyłączamy
 * auto-wybór konta GIS, porzucamy czekającą kolejkę (r31: inna osoba
 * na urządzeniu nie może drenować cudzych intencji), przeładowanie.
 * UWAGA: konfiguracja (API/klucz) zostaje — to ustawienia strony, nie sesji. */
function wyloguj() {
  TOKEN = '';
  wyczyscSesje(); // r28: „zaloguj jako ktoś inny" NIE może wrócić starym tokenem
  try { localStorage.removeItem(KLUCZ_KOLEJKI); } catch (ign) {} // r31: porzucamy intencje
  WYLOGOWANY_WLASNIE = true; // r28: bez One Tap zaraz po świadomym wylogowaniu
  try {
    if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
      google.accounts.id.disableAutoSelect();
    }
  } catch (ign) { }
  location.reload();
}

/* r38: PIŁECZKA KTS (10% akcent palety 60-30-10) — znak ze strony klubu
 * (favicon.svg: piłka z koroną 5 gwiazdek, „KTS 40+"). Kolor: pomarańcz
 * #FF6B35 z granatowym konturem #1A2433 (kontrast ikony ≥3:1 na każdym
 * jasnym tle zapewnia kontur — audyt r38). Do v0.7.2 siedziała na
 * ekranie logowania; r62 (prośba Tomka: „piłeczkę wykorzystamy gdzie
 * indziej") zdjęta — czeka na nowe miejsce (np. favicon/topbar), więc
 * definicja ZOSTAJE, żeby nie wyważać jej od zera. */
var PILKA_SVG =
  '<svg viewBox="0 0 120 120" role="img" aria-label="Piłeczka KTS Gliwice" xmlns="http://www.w3.org/2000/svg">' +
    '<defs>' +
      '<radialGradient id="pk" cx="32%" cy="28%" r="75%">' +
        '<stop offset="0%" stop-color="#FFE3D6"/>' +
        '<stop offset="55%" stop-color="#FF8B5C"/>' +
        '<stop offset="100%" stop-color="#FF6B35"/>' +
      '</radialGradient>' +
    '</defs>' +
    '<circle cx="60" cy="60" r="55" fill="url(#pk)" stroke="#1A2433" stroke-width="4"/>' +
    '<path fill="#1A2433" d="M0,-10 L2.24,-3.09 L9.51,-3.09 L3.64,1.18 L5.88,8.09 L0,3.82 L-5.88,8.09 L-3.64,1.18 L-9.51,-3.09 L-2.24,-3.09 Z" transform="translate(60 32)"/>' +
    '<path fill="#1A2433" d="M0,-8 L1.79,-2.47 L7.61,-2.47 L2.91,0.95 L4.7,6.47 L0,3.05 L-4.7,6.47 L-2.91,0.95 L-7.61,-2.47 L-1.79,-2.47 Z" transform="translate(79 37)"/>' +
    '<path fill="#1A2433" d="M0,-8 L1.79,-2.47 L7.61,-2.47 L2.91,0.95 L4.7,6.47 L0,3.05 L-4.7,6.47 L-2.91,0.95 L-7.61,-2.47 L-1.79,-2.47 Z" transform="translate(41 37)"/>' +
    '<path fill="#1A2433" d="M0,-8 L1.79,-2.47 L7.61,-2.47 L2.91,0.95 L4.7,6.47 L0,3.05 L-4.7,6.47 L-2.91,0.95 L-7.61,-2.47 L-1.79,-2.47 Z" transform="translate(90 52)"/>' +
    '<path fill="#1A2433" d="M0,-8 L1.79,-2.47 L7.61,-2.47 L2.91,0.95 L4.7,6.47 L0,3.05 L-4.7,6.47 L-2.91,0.95 L-7.61,-2.47 L-1.79,-2.47 Z" transform="translate(30 52)"/>' +
    '<text x="60" y="88" font-family="Arial Narrow, Arial, sans-serif" font-size="22" font-weight="700" fill="#1A2433" text-anchor="middle" letter-spacing="1">KTS</text>' +
    '<text x="60" y="108" font-family="Arial Narrow, Arial, sans-serif" font-size="14" font-weight="700" fill="#1A2433" text-anchor="middle" letter-spacing="0.4">40+</text>' +
  '</svg>';

function pokazLogowanie(komunikat) {
  var app = document.getElementById('app');
  document.body.classList.remove('widok-raportow');   // r74: wylogowanie z Raportów zdejmuje styl wydruku
  // co brakuje do pełnego działania (r17: ekran logowania ma być PIERWSZY
  // i ALWAYS — informacja o brakach to kartka info, nie karta ustawień)
  var braki = [];
  if (!K.API) braki.push('adres API (wdrożenie Apps Script)');
  if (!K.KLUCZ) braki.push('Client ID (logowanie Google)');
  app.innerHTML =
    '<div class="ekran-pelny logowanie">' +
      /* r62→r64: logo klubowe z materiałów Tomka (plik logo.png).
       * r64 (po „logo jest obcięte, a winno być ładnie
       * wycentrowane"): przyczyną był mój render — SVG ma
       * width=„150mm" (≈567 px w HTML), a renderowałem w divie
       * 512 px, więc sam obcinałem ~15/150 j.u. z prawej i dołu.
       * Teraz: render w pikselach, herb + 10% marginesu,
       * WYCENTROWANY na kwadracie 512×512 (marginesy 23/23/23/23
       * px), PNG-8 tRNS 26 KB (35% przezroczystych), leży
       * bezpośrednio na tle ekranu (biel plakietki z r62 zdjęta
       * w r63). Wyświetlane 104×104 (tarcza ~95 px). ?v= jak przy
       * skryptach — przy zmianie pliku cache pada sam. */
      '<div class="logo"><img src="logo.png?v=' + WERSJA_UI + '" alt="Logo KTS Gliwice"></div>' +
      '<h1>Dziennik Obecności</h1>' +
      /* r62 (prośba Tomka): było „KTS Gliwice — zapis obecności na
       * treningach. / Zaloguj się kontem Google, na które właściciel
       * klubu dał Ci dostęp." — teraz samo „Zaloguj się" (mówi logo
       * i h1; ekran ma być drzwi, nie ulotka). */
      '<p>Zaloguj się</p>' +
      (komunikat ? '<p style="color:var(--blad);font-size:.9rem">' + esc(komunikat) + '</p>' : '') +
      (braki.length
        ? '<div style="background:var(--tlo);border:1px solid var(--info);border-radius:10px;padding:10px 14px;margin:6px 0 2px;max-width:420px;font-size:.85rem;color:var(--info);text-align:left">' +
            '⏳ Strona czeka na dokończenie podłączenia do arkusza przez właściciela (brakuje: ' + esc(braki.join(' i ')) + ').' +
            ' Gdy je uzupełni, przycisk poniżej od razu zadziała.</div>'
        : '') +
      '<div class="przycisk-w-srodku" id="przycisk-google"></div>' +
      '<p id="google-info" style="font-size:.85rem;color:var(--szary);max-width:420px;margin:4px 0"></p>' +
      '<p style="font-size:.75rem;color:var(--szary)">' + WERSJA_UI + '</p>' +
      /* r47: przycisk ustawień CHWILOWO ukryty (prośba Tomka) —
       * USTAWIENIA_WLASNICIELA = false wraca jednym słowem */
      (USTAWIENIA_WLASNICIELA
        ? '<button class="link-tryb" onclick="pokazKonfiguracje()" style="font-size:.72rem">Ustawienia strony (dla właściciela)</button>'
        : '') +
    '</div>';
  zainicjujGoogle();
}

function zainicjujGoogle() {
  if (!K.KLUCZ) {
    // bez Client ID Google nie obsłuży logowania (wymóg Google, nie nasz) —
    // pokazujemy przycisk w stanie „jeszcze nieaktywny" i uczciwie mówimy,
    // co się stanie po kliknięciu; NIE ukrywamy całego ekranu logowania
    var pojemnik = document.getElementById('przycisk-google');
    if (!pojemnik) return;
    pojemnik.innerHTML =
      '<button id="btn-google-off" style="display:inline-flex;align-items:center;gap:10px;' +
        'background:#fff;border:1px solid var(--linia);border-radius:8px;min-height:44px;padding:0 18px;' +
        'font-size:.95rem;color:#0F1B2D;cursor:pointer;box-shadow:0 1px 2px rgba(15,27,45,.15)">' +
        '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.3 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C.9 16.1 0 19.9 0 24s.9 7.9 2.6 11.3l7.8-6.6z"/><path fill="#34A853" d="M24 48c6.2 0 11.5-2 15.5-5.6l-7.6-5.9c-2.1 1.4-4.8 2.3-7.9 2.3-6.3 0-11.7-3.8-13.6-9.1l-7.8 6.6C6.5 42.6 14.6 48 24 48z"/></svg>' +
        'Zaloguj się z Google' +
      '</button>';
    pojemnik.querySelector('#btn-google-off').addEventListener('click', function () {
      var info = document.getElementById('google-info');
      if (info) info.textContent =
        'Logowanie Google zacznie działać, gdy właściciel uzupełni brakujące ustawienia strony.' +
        /* r47: karta ustawień chwilowo ukryta — wskazówka „wejdź
         * w Ustawienia strony" tylko gdy przycisk naprawdę wisi */
        (USTAWIENIA_WLASNICIELA ? ' Jeśli to Ty — wejdź w „Ustawienia strony” na dole.' : '');
    });
    return;
  }
  // GIS ładuje się asynchronicznie — czekamy aż google.accounts stanie się dostępne
  var proby = 0;
  (function czekaj() {
    if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
      google.accounts.id.initialize({
        client_id: K.KLUCZ,
        callback: function (odp) { poZalogowaniu(odp.credential); }
      });
      google.accounts.id.renderButton(
        document.getElementById('przycisk-google'),
        { theme: 'outline', size: 'large', text: 'signin_with', locale: 'pl' }
      );
      // r28: One Tap — na ekranie logowania Google próbuje najpierw
      // jednoklikowego wyboru konta (zapisanego w przeglądarce);
      // wyłączone tylko gdy user świadomie wylogował się przed chwilą
      // (skipped moment) — wtedy pełne okno wyboru konta
      if (!WYLOGOWANY_WLASNIE) {
        try {
          google.accounts.id.prompt(function (n) {
            //„moment" notyfikacji: skippowane (rate limit / wylogowanie)
            // = nic; user może kliknąć zwykły przycisk poniżej
          });
        } catch (ign) { }
      }
      return;
    }
    if (++proby < 40) setTimeout(czekaj, 250); // 10 s na załadowanie GIS
  })();
}

function poZalogowaniu(token) {
  TOKEN = token;
  zapiszSesje(token); // r28: przeładowanie strony nie wyrzuca do logowania
  document.getElementById('app').innerHTML =
    '<div class="ekran-pelny"><div class="spinner"></div><p>Sprawdzam dostęp…</p></div>';
  odswiezStan();
}

/* ------------------------------------- ustawienia strony (tylko gdy brak configu) */
function pokazKonfiguracje() {
  var tlo = document.createElement('div');
  tlo.className = 'tlo-modal';
  tlo.innerHTML =
    '<div class="modal">' +
      '<h2>Połącz stronę z arkuszem</h2>' +
      '<p style="font-size:.85rem;color:var(--szary);margin:0 0 4px">Strona (GitHub Pages) rozmawia z arkuszem Google przez API Apps Script.' +
      ' Wypełnia właściciel klubu — trenerzy dostają gotowy link i nic tu nie zmieniają.</p>' +
      '<label>Adres API (URL wdrożenia — kończy się na /exec)</label>' +
      '<input id="f-api" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(K.API) + '" autocomplete="off" spellcheck="false">' +
      '<label>Client ID OAuth (Google Cloud Console)</label>' +
      '<input id="f-klucz" placeholder="1234567890-abc…apps.googleusercontent.com" value="' + esc(K.KLUCZ) + '" autocomplete="off" spellcheck="false">' +
      '<div class="przyciski">' +
        '<button class="btn-drugi" id="f-anuluj">Anuluj</button>' +
        '<button class="btn-glowny" id="f-zapisz">Zapisz i sprawdź</button>' +
      '</div>' +
      '<p id="f-status" style="font-size:.85rem;color:var(--szary);margin:10px 0 0"></p>' +
      '<p style="font-size:.78rem;color:var(--szary);margin:12px 0 0">Link dla trenerów (skopiuj i wyślij):<br>' +
      '<span id="f-link" style="word-break:break-all"></span></p>' +
    '</div>';
  document.body.appendChild(tlo);
  var odswiezLink = function () {
    var baza = location.origin + location.pathname;
    tlo.querySelector('#f-link').textContent =
      baza + '#api=' + encodeURIComponent(tlo.querySelector('#f-api').value.trim()) +
      '&klucz=' + encodeURIComponent(tlo.querySelector('#f-klucz').value.trim());
  };
  odswiezLink();
  tlo.querySelector('#f-api').addEventListener('input', odswiezLink);
  tlo.querySelector('#f-klucz').addEventListener('input', odswiezLink);
  tlo.querySelector('#f-anuluj').addEventListener('click', function () { tlo.remove(); });
  tlo.querySelector('#f-zapisz').addEventListener('click', function () {
    var status = tlo.querySelector('#f-status');
    var api = tlo.querySelector('#f-api').value.trim();
    var klucz = tlo.querySelector('#f-klucz').value.trim();
    status.style.color = 'var(--blad)';
    // walidacja PRZED zapisem (r17: wklejony „`” kończył się JSON.parse…)
    if (!/^https:\/\/.+\/exec$/.test(api)) {
      status.textContent = '✗ Adres API powinien zaczynać się od https:// i kończyć na /exec. ' +
        'Skopiuj CAŁY adres z Apps Script: Wdróż → Zarządzaj wdrożeniami → ikona 🌐.';
      return;
    }
    if (!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(klucz)) {
      status.textContent = '✗ Client ID to ciąg kończący się na .apps.googleusercontent.com — ' +
        'skopiuj go z Google Cloud Console (APIs & Services → Credentials).';
      return;
    }
    status.style.color = 'var(--szary)';
    status.textContent = 'Sprawdzam połączenie z API…';
    zapiszKonfiguracje(api, klucz);
    // health-check: ping nie wymaga logowania
    wywolaj('ping', {}, function (e, w) {
      if (e) {
        status.style.color = 'var(--blad)';
        status.textContent = '✗ ' + e.message;
        return;
      }
      if (w && w.blad === 'DOSTEP_ZABRONIONY') {
        // r19: przeglądarka nie odróżnia 401 (dostęp „tylko ja”) od
        // nieistniejącego wdrożenia (Google w obu przypadkach blokuje
        // CORS) — mówimy o obu możliwościach, po ludzku
        status.style.color = 'var(--blad)';
        status.textContent = '✗ Nie mogę się połączyć. Dwie najczęstsze przyczyny: ' +
          '1) literówka w adresie (musi zaczynać się od https://script.google.com… i kończyć na /exec), ' +
          '2) we wdrożeniu „Kto ma dostęp” stoi coś innego niż „Każdy” — zmień: Apps Script → Wdróż → ' +
          'Zarządzaj wdrożeniami → ✎ → „Kto ma dostęp”: Każdy → Wdróż (adres się nie zmieni).';
        return;
      }
      if (!w || !w.ok) {
        status.style.color = 'var(--blad)';
        status.textContent = '✗ Pod tym adresem nie odpowiada nasze API. Sprawdź, czy wkleiłeś adres ' +
          'wdrożenia (kończy się na /exec) i czy wdrożenie jest opublikowane.';
        return;
      }
      status.style.color = 'var(--akcent)';
      status.textContent = '✓ Połączenie działa (API ' + w.api + '). Odświeżam stronę…';
      setTimeout(function () { location.reload(); }, 1000);
    });
  });
}

/* ------------------------------------------------ start */
/* r42: sesja vs kalendarz. Do r42 data przeglądanego dnia (S.data)
 * ustawiała się RAZ — dzisiaj z pierwszego stanu — i nigdy nie ruszała.
 * Apka otwarta przez noc (PWA na telefonie trenera, karta z wczorajszego
 * treningu) pokazywała rano WCZORAJSZY dzień z wczorajszymi obecnościami:
 * wszyscy „obecni", a pole daty wyglądająco identycznie jak bieżącego
 * dnia. Zgłoszenie właściciela („dodałem jedną osobę i w interfejsie
 * pojawiły mi się obecności z poprzedniego dnia") to właśnie ten stan —
 * dodanie członka przerysowuje listę, więc wczorajsze kafle „wyszły"
 * na wierzch.
 *
 * Naprawa — trzy zasady:
 *  1. POWRÓT do apki (odlokowanie telefonu, karta na wierzch, powrót
 *     z bfcache) = przeskok na dziś, jeżeli dzień minął i trener NIE
 *     wybrał daty ręcznie. Ręczny wybór (S.dataRecznie) jest nietykalny
 *     do przeładowania strony — świadome przeglądanie historii nie może
 *     „uciekać" pod trenerem.
 *  2. Pole daty ZNAKUJE dzień inny niż dziś (klasa .data-inna: pomarańczowe
 *     tło, title „wróć na dziś") — koniec z „niepozornym" wyglądem,
 *     przez który wczorajszy dzień mylił się z dzisiejszym.
 *  3. Kolejka/wLocie z datą WCAT nie blokują przeskoku: intencje wiążą
 *     się z datą wpisu (r41), więc po powrocie na dziś kafle rysują się
 *     z prawdy arkusza dla DNIA DZISIEJSZEGO, a wczorajsze wpisy drenują
 *     się pod własnymi datami.
 * Przeskok to zwykłe S.data = dziś + render — prawdę przyniesie cichy
 * dajStan z tego samego powrotu (hooki poniżej) albo odpowiedź drenażu.
 *
 * r43 (noc 28/29.11): r42 wyrywało dzień także trenerowi, który AKTYWNIE
 * odhaczał wczorajszą listę tuż po północy — siatka bielała bez słowa,
 * a kolejny tap leciał już na dziś. Teraz:
 *  - trener tapnął w ciągu ostatnich AKTYWNOSC_MS → ZOSTAJE na dniu
 *    z pola; tylko raz przerysowujemy (pomarańczowa data + banerDnia
 *    „zapisy trafiają na 28.11 [Przejdź na dziś]");
 *  - trener nieaktywny (apka leżała od wczoraj) → przeskok jak w r42,
 *    ale z toastem „Przeszła północ — lista pokazuje dziś", bo cicha
 *    zmiana dnia pod ręką to dokładnie to, co wydało się „duchami". */
function wrocNaDzisiejszyDzien() {
  if (!S.stan || S.dataRecznie) return; // ręcznie wybrana data: nietykalna
  var dzis = lokalnaData(new Date());
  if (S.data === dzis) return;          // nic się nie zmieniło
  if (Date.now() - (S.ostatniTap || 0) < AKTYWNOSC_MS) {
    if (S.dzienRenderu !== dzis) renderuj(); // znacznik daty + baner dnia
    return;
  }
  S.data = dzis;
  renderuj();
  toastPolnoc(dzis);
}

function start() {
  // r34: strona = APLIKACJA — najpierw sprawdzamy, czy na GitHub Pages
  // jest nowsza wersja (wersja.json, no-store); user ma się logować
  // ZAWSZE do najnowszej (ustalenie z właścicielem, „ważne!").
  sprawdzWersjeStrony();
  initDzwieku();   // r44: zapamiętany wybór 🔊/🔇 (localStorage) zanim padnie pierwszy render
  initMotywu();    // r59: motyw (localStorage; brak wyboru → noc, r60) — zanim padnie pierwszy render
  // r45: audio odblokowuje się PIERWSZYM gestem na stronie (Android/iPhone
  // startują kontekst wstrzymany — bez tego pierwszy dźwięk bywa niemy).
  // pointerdown = dotyk i mysz; touchstart/touchend/click = starsze
  // przeglądarki (r46: touchstart dokładony — nie każdy Android ma pointer).
  ['pointerdown', 'touchstart', 'touchend', 'click'].forEach(function (zdarzenie) {
    document.addEventListener(zdarzenie, odblokujAudio, { capture: true, passive: true });
  });
  // r17 (ekran logowania ma być PIERWSZY, zawsze): konfiguracja strony
  // nie blokuje wejścia — braki pokazuje żółta kartka na ekranie
  // logowania, kartę ustawień otwiera właściciel linkiem na dole.
  // r28: zapamiętana sesja (localStorage) — F5 NIE wyrzuca do logowania;
  // token wygasły sprzątamy po stronie BLAD_TOKENA w odswiezStan.
  if (TOKEN) { odswiezStan(); return; }
  var zapamietany = odczytajSesje();
  if (zapamietany) {
    TOKEN = zapamietany;
    document.getElementById('app').innerHTML =
      '<div class="ekran-pelny"><div class="spinner"></div><p>Wracam do dziennika…</p></div>';
    odswiezStan();
    return;
  }
  // jest API? → zdrowy ping (r19: wdrożenie z dostępem „tylko ja"
  // odpowiada 401 — wykrywamy i mówimy właścicielowi, co poprawić,
  // żeby trener nie widział tylko wiecznego kręcenia)
  if (K.API) {
    wywolaj('ping', {}, function (e, w) {
      if (!e && w && w.ok) { pokazLogowanie(); return; }
      pokazLogowanie(
        (!e && w && w.blad === 'DOSTEP_ZABRONIONY') ? PRZYCISK_DOSTEP :
        'Chwilowy problem z połączeniem z arkuszem — odśwież stronę za chwilę.');
    });
    return;
  }
  pokazLogowanie();
}

(function startAuto() { start(); })();

/* r34: powrót do apki (odlokowanie telefonu / karta na wierzch) traktujemy
 * jak otwarcie aplikacji: (1) sprawdzamy wersję — auto-aktualizacja,
 * (2) CICHY dajStan — obecności zaznaczone na INNYM urządzeniu (drugi
 * trener, ten sam trening) pojawiają się same, bez działania usera.
 * Multi-urządzenie: duplikatom i tak zapobiega idempotentny backend
 * (ten sam zawodnik+dzień → istnialo:true, zero nowego wiersza), tu
 * chodzi o to, by drugi trener WIDZIAŁ stan pierwszego przed tapnięciem.
 * Cisza przy błędzie sieci (patrz odswiezStan); nie odświeżamy w trakcie
 * wysyłki/kolejki (własne zmiany i tak nadejdą z odpowiedzi mutacji).
 *
 * r36 (zgłoszenie właściciela: „odświeżyłem na desktop → 0.4.2, na
 * telefonie → 0.4.0 — wymuszanie aktualnej wersji NIE DZIAŁA"):
 *  a) pageshow + persisted — karta wrócona z bfcache (iOS/Android trzyma
 *     ją w pamięci) NIE strzela visibilitychange; a apka z bfcache to
 *     żywy kod STAREJ wersji (telefon z v0.4.0 nie miał w ogóle
 *     mechanizmu sprawdzania — powstał w r34/v0.4.2);
 *  b) interwał 60 s — karta otwarta non-stop (trening w toku) też ma
 *     prawo dostać aktualizację bez czekania na zmianę widoczności;
 *  c) throttle sprawdzeń 60 s → 20 s (visibilitychange + pageshow mogą
 *     strzelać podwójnie; 20 s wystarcza anty-pętli, bo auto-reload i
 *     tak ma własnego strażnika 30 s). */
document.addEventListener('visibilitychange', function () {
  if (document.visibilityState !== 'visible') return;
  wrocNaDzisiejszyDzien(); // r42: minął dzień? wracamy na dziś (chyba że ręcznie wybrano)
  sprawdzWersjeStrony();
  if (TOKEN && S.stan && !S.wLocie && !S.kolejka.length && !S.pauza) {
    odswiezStan(null, null, null, true);
  }
});

/* r36a: bfcache — karta przywrócona z pamięci (wstecz/przywrócenie karty
 * na iOS Safari) wraca BEZ przeładowania: kod apki to wciąż stara wersja,
 * a visibilitychange często nie strzela. pageshow(persisted=true) to
 * JEDYNY sygnał takiego powrotu. Robimy to samo co przy visibilitychange. */
window.addEventListener('pageshow', function (ev) {
  if (!ev.persisted) return; // zwykłe załadowanie — start() już sprawdzał
  wrocNaDzisiejszyDzien();   // r42: minął dzień w bfcache? wracamy na dziś
  OSTATNIE_SPRAWDZENIE_WERSJI = 0; // wymuszamy sprawdzenie (throttle minął)
  sprawdzWersjeStrony();
  if (TOKEN && S.stan && !S.wLocie && !S.kolejka.length && !S.pauza) {
    odswiezStan(null, null, null, true);
  }
});

/* r38: obrót telefonu / zwężenie okna — pill monitora ma DWA warianty
 * tekstu (pełny desktop, skrót „X/Y" ≤640px) i po zmianie szerokości
 * musi się przerysować (lekcja r29: tekstu nie skróci CSS). Tani,
 * debounced render; nie strzela przy zwykłym scrollu.
 * r40: tu też przeliczamy rzeczy, które zależą od SZEROKOŚCI kolumn:
 * dopasowanie tekstu kafli i odstęp listy pod dymkiem błędu. */
var TIMER_RESIZE = null;
window.addEventListener('resize', function () {
  if (TIMER_RESIZE) clearTimeout(TIMER_RESIZE);
  TIMER_RESIZE = setTimeout(function () {
    TIMER_RESIZE = null;
    if (S.stan && !S.trybCzlonkowie) {
      aktualizujLicznik();
      dopasujTekstKafli();
      dopasujMiejscePodDymkiem();
    }
  }, 150);
});

/* r36b: karta otwarta ciągle (trening) — kontrola wersji co 60 s nawet
 * bez zmiany widoczności. Bez tego apka żyjąca kilka godzin nigdy nie
 * dowie się o nowej wersji. Cisza przy błędach — jak zawsze.
 * r42: tu też przeskakujemy na dziś po zmianie dnia kalendarzowego —
 * karta otwarta od wczoraj rano nie strzela visibilitychange, więc bez
 * tego trener patrzyłby na wczorajszy dzień aż do własnego kliknięcia. */
setInterval(function () {
  if (document.visibilityState !== 'visible') return; // ukryta karta: nie pytamy
  wrocNaDzisiejszyDzien(); // r42: minął dzień? dziś (chyba że ręcznie wybrano)
  sprawdzWersjeStrony();
}, 60000);

/* r36c: Service Worker „apka zawsze najnowsza". CDN GitHub Pages (Fastly)
 * ignoruje query-stringi w kluczu cache (pomiar r36: wersja.json?t=
 * <unikalny> → HIT wpisu sprzed minut) i wysyła max-age=600 na wszystko —
 * dlatego ?t=/​?aktualizacja= z r34 omijały co najwyżej cache przeglądarki.
 * SW przechwytuje nawigacje i wersja.json z {cache:'no-store'} — żądanie
 * idzie do sieci z pominięciem WSZYSTKICH cache; po publikacji Pages
 * robi purge CDN. Rejestracja jest cicho pomijana (file://, stare
 * przeglądarki) — apka działa dalej wg modelu r34. */
if ('serviceWorker' in navigator) {
  try {
    navigator.serviceWorker.register('sw.js').catch(function () { /* cisza */ });
  } catch (ign) { /* rejestracja nie może zepsuć startu */ }
}
