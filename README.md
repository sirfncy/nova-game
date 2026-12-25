# Novas by

Mjukt 2D-spel för en 2,5-åring. En svepbar gata med hus; knacka på ett hus, gå in, träffa familjen och spela.
Ren HTML/JS (inga byggsteg, inga beroenden). Fungerar offline när den sparats på hemskärmen.

## Köra lokalt
```bash
cd "/Users/emilseres/Projekt/nova-game" && python3 -m http.server 5173
```
Öppna http://localhost:5173. (Service workern cachar: efter ändringar, ladda om två gånger.)

## Hosta
Det är bara statiska filer. Dra hela mappen till Netlify Drop, Cloudflare Pages, GitHub Pages eller valfri webbserver. Kräver HTTPS för att kunna installeras.

## Spara på iPad
Safari → öppna adressen → Dela → **Lägg till på hemskärmen**. Då startar den i helskärm.
Tips: **Guidad åtkomst** (Inställningar → Hjälpmedel) låser iPaden i appen så dottern inte hamnar på hemskärmen. Ljud: är iPaden i tyst läge hörs varken rösten eller ljudeffekterna.

## Lägga in egna bilder (`js/data.js`)
| Fält | Vad | Exempel |
|---|---|---|
| `house.image` | foto/illustration av huset | `assets/houses/mormor.png` |
| `person.image` | person, genomskinlig PNG (stående, ca 100×168-proportion) | `assets/people/mormor.png` |
| `person.kind`, `person.ghost` | `'dog'`, `'cat'` eller `'ghost'` ger hund, katt eller spöke; `ghost: true` på en katt ger en genomskinlig spökkatt som svävar | Bamse |
| `house.photo` | foto till pusslet | `assets/photos/mormor.jpg` |
| `game` | `puzzle`, `bubbles`, `xylophone`, `shapes`, `digger` (grävmaskin), `feed` (mata djuren), `count` (räkna), `trucks` (lasta lastbilen) | |
| `place` | ortsnamn på en skylt före huset | `'Tyringe'` |
| `upstairs` | personer på övervåningen (trappa i rummet) | farmors hus |
| `basement` | personer i källaren (lucka i golvet; datorer, spel, godis). Den första i listan sitter i spelstolen | Josefin och Jonatans hus |
| `puzzle: {cols, rows}` | pusslets storlek, standard 2×2 | |

Lägger du till en person eller byter namn: spela in namnet också (se *Rösten* längre ner). Lägg även nya filer i `FILES` i `sw.js` och höj `CACHE`-versionen, så de funkar offline.

## Struktur
- `js/main.js` gata, knackning, rum, spelstart · `js/art.js` + `js/art2.js` all SVG-grafik (husen efter foton, fordon, möbler) · `js/audio.js` syntade ljudeffekter · `js/voice.js` rösten
- På gatan ska alla figurer alltid gå att ta upp: de ligger framför allt som står stilla (hus, spel, pooler, parkerade bilar), de små framför de stora. Bara det som kör åker framför dem. Lagren står beskrivna ovanför `#street` i `css/style.css`.
- Mörka rum: när lampan är släckt kommer ljuset från månen i fönstret (i källaren från datorn, på vinden från luckan), se `layoutFamily` i `js/main.js`.
- `js/edges.js` + `css/edges.css` gatans ändar: havet längst till vänster (båt, fiskar, krabba; figurer kan bada) och skogen längst till höger (rådjur, igelkott, fåglar)
- `js/toys.js` + `css/toys.css` sakerna i rummen som svarar på tryck: en egen leksak i varje hus (tåget hos Victor, stjärnlampan hos Nova, klossarna i Göteborg, gökuret hos mormor, akvariet hos farmor, garnnystanet och tuggummiautomaten i Tyringe, spindeln och tavlan hos spökena) och tavlor, blommor, böcker, fönster, sängar och hyllor. Regel: *saker* svarar på tryck, aldrig ytor som väggar, golv och mattor.
- `js/gamer.js` spelhörnan i källaren: Jonatan sitter vid datorn med ryggen mot oss och spelar. Trycker man på honom snurrar stolen så att man ser honom, och drar man i honom reser han sig. Spelen på skärmen ligger i `GAMES`.
- `js/street.js` husen på gatan svarar utanför dörren: i fönstren tittar någon i familjen ut och hejar, och skorstenen puffar.
- `css/responsive.css` anpassningar för olika skärmar. Stående läge fungerar på surfplatta; mobil i stående visar vrid-skylten.
- `js/top.js` skärmens överkant på iPad: iPadOS lägger en egen hinna under statusraden, färgad efter sidans bakgrund. `setTop` ger sidan den bakgrund som gör att hinnan inte syns. Färgen högst upp på varje skärm står i `TOP`: gör man ett nytt rum eller spel, eller byter färg högst upp, ska raden där följa med. Under hinnan ska det dessutom vara slätt: rummen har en taklist (`.tak`), spelen inomhus likaså (`ceiling` i `js/scenes.js`) och ute är det bara himmel där. Listen finns bara där skärmen har en statusrad.
- iPad nertill: i hemskärmsläge är sidan en statusrad för kort. Därför har `html` i `css/style.css` höjden 100 % plus statusraden. Sätt inte `position: fixed` på `html`, då kommer listen nertill tillbaka. `--upp` är hur långt ner knappar, lampor och sol ska börja för att gå fria från statusraden och hinnan (samma mått i js: `upp()` i `js/drag.js`; `sunk()` är hur mycket längre ner hemknappen då sitter).
- `js/rest.js` viloläget: rör ingen skärmen på två minuter mörknar den och allt stannar (ljudmotorn, klockorna, rörelserna), och ett tryck väcker spelet där det var. Samma sak när iPaden låses. En webbsida kan inte släcka iPaden själv, det gör iPadens inställning *Lås automatiskt* (i Guidad åtkomst: *Automatisk skärmlåsning*). Filen måste laddas först i `js/main.js`, för `setTimeout`, `setInterval` och `requestAnimationFrame` går genom den.
- `js/drag.js` allt man drar i spelen: ligger alltid överst, hoppar inte till när man tar i det och bryr sig bara om ett finger åt gången. `lift` sköter ordningen, så sätt inte `z-index` på det man drar.
- Appikonen ritas i `design/icon.html` och renderas till `icons/nova-*.png`. Byter du ikon: nytt filnamn eller ny `?v=`, och ta bort + lägg till appen på hemskärmen igen (iPad uppdaterar inte ikonen själv).
- `js/wardrobe.js` garderoben: utklädnader i tre delar (huvud, tröja, byxor+skor). Lägg till fler i `COSTUMES`. I garderoben visas ett plagg per del (huvud, tröja, ben); plaggen är slumpade, och man drar plagget till personen i spegeln för att ta på det, och då dyker nästa plagg upp. Kläderna sitter kvar tills spelet startar om. Möbeln har varje rums färger (`LOOKS`): ett målat skåp på golvet där det finns plats, annars en klädhylla på väggen (`liftWardrobe` i `js/main.js` letar upp en ledig plats)
- Ibland snöar det och snön lägger sig på gräset. Då kommer jultomten i sin släde med renar och landar på Novas hus; trycker man på honom flyger han iväg.
- `js/extras.js` extra liv i byn:
  - Dag och natt: ibland blir det natt med måne, stjärnor och tända fönster, och figurerna gäspar. Trycker man på solen eller månen byter man direkt.
  - Regn: pölar man kan plaska i, en mjuk åska, och en regnbåge efteråt.
  - Djur vandrar förbi: igelkott, räv, hare och ankfamilj. Trycker man på dem gör de något roligt.
  - En svensk röst säger namnet på den man trycker på.
  - Tomten lämnar ett paket vid dörren med en överraskning i.
  - Ballonger stiger ibland; trycker man säger rösten färgen ("Röd ballong"). Bilar, bubblor och former säger också sin färg.
  - Trycker man på ankfamiljen räknar rösten "En, två, tre".
- Ett spel per hus (leksaken i rummet). "Stora och små" (`js/games/sizes.js`) och räknespelet (`js/games/count.js`) finns i spelmenyn.
- Spelmenyn: knappen nere till höger ute på gatan visar alla spel som bilder (ingen text). Spel som hör till ett hus startas med husets saker (pusslet får Novas bilder).
- Lägga ved (`js/games/wood.js`): vedboden i skogen – dra vedträna till boden så travas de, rösten räknar.
- Xylofonen (`js/games/xylophone.js`) spelar riktiga barnvisor: staven som lyser är nästa ton, och prickarna överst visar melodin. Visorna står i `SONGS`.
- Bara i spelmenyn: memory (`js/games/memory.js`, hitta par – varannan nivå familjens ansikten, varannan djur), måla (`js/games/paint.js`, välj färg och tryck på bildens delar; två bilder per nivå; när allt är målat kommer nästa bild av sig själv) och skuggspel (`js/games/shadows.js`, dra djuret till sin skugga).
- Biltvätten: den rena bilen kör iväg åt höger och nästa smutsiga bil rullar in från vänster.
- Kortare paus mellan nivåerna (cirka 1 sekund). När det snöar lägger sig snö på hustak, kullar, träd, buskar och i skogen (`roofSnow`/`edgeSnow` i `js/art.js`).
- Rösten: allt som spelet säger är inspelat i förväg och ligger i `assets/rost.bin`. `say` i `js/extras.js` spelar upp det genom `js/voice.js`, och ljudeffekterna dämpas så länge rösten pratar. Webbläsarens egen röst är bara reserv, om en text saknar inspelning.
  - `say(text, null, true)` avbryter det som sägs (för svar på tryck). `sayNext(text)` väntar tills rösten har talat till punkt (för det spelet säger av sig självt).
  - **Ny eller ändrad text i spelet?** Skriv in den i `FRASER` i `verktyg/fraser.py` och spela in med `verktyg/rost.py` (hur man gör står överst i filen, `--bara ord` spelar bara in det som behövs). På localhost varnar konsolen när en text saknar inspelning.
  - **Sägs ett namn fel?** Ändra uttalet i `UTTAL` i `verktyg/fraser.py` och spela in fraserna med det namnet igen.
  - Rösten är Kungliga bibliotekets svenska röst (KBLab, tränad på NST:s inspelningar, fri att använda: CC0), gjord med talprogrammet [Piper](https://pypi.org/project/piper-tts/). I original är den en mycket mörk mansröst; `rost.py` gör den ljusare och livligare (`HOJD`, `KROPP`, `MELODI`).
- Lekplatser ute i byn (knappar med en stjärna på gatan, `spot()` i `js/main.js`), tillbaka-knappen går ut på gatan igen:
  - Vid stranden: fiska (`js/games/fish.js`) – tryck på fiskarna så hoppar de i hinken, rösten räknar
  - Vid mormors äppelträd: plocka äpplen (`js/games/apples.js`) – dra äpplena till korgen; senare nivåer har fler äpplen i olika färger (alla ska i korgen)
  - I Tyringe: biltvätten (`js/games/wash.js`) – gnugga bort leran, bilen glittrar
  - Vid skogen: tittut (`js/games/peek.js`) – djur gömmer sig i buskarna
- Huset-knappen uppe till vänster går alltid direkt ut på gatan, även från ovanvåningen och källaren.
- Offline: `sw.js` cachar alla filer (en fil i taget, så en strulig fil inte stoppar resten) och visar cachen direkt.
- `js/help.js` hjälp när man fastnar: efter 6 sekunder utan tryck visar en hand nästa steg och rösten säger vad man ska göra. Varje spel har en rad i `HELP`; nya spel behöver en egen, och byter man klassnamn i ett spel ska raden följa med.
- `js/crew.js` familjen i spelen: de som bor i huset är med i husets spel och hejar när det går bra (Farfar kör grävmaskinen, Pappa hugger ved, Mamma och Nova räknar i köket …). `stand` ställer någon i scenen, `behind` ställer någon bakom ett bord eller staket, `seat` + `ride` sätter någon i ett fordon och `cheer` får alla att hoppa. Kläderna från garderoben följer med (`who`).
- `js/scenes.js` + `css/scenes.css` bakgrunderna i spelen: `scene(root, (W, H) => svg)` ritas om efter skärmens storlek, med färdiga delar (kullar, träd, moln, hus, staket, hyllor, vimplar). Bakgrunden svarar aldrig på tryck.
- `js/pics.js` ritade djur och saker i stället för emojier: `face('dog')` är ett ansikte, `pic('apple')` en hel sak eller ett helt djur.
- `js/games/*.js` ett minispel per fil: `export default function start(root, ctx)`; `ctx.win({exit})` ger konfetti/stjärna
