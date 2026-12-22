# Allt som spelet säger. Ändras en text i spelet ska den ändras här också, och sedan spelas rösten in på nytt (se rost.py).
# (På localhost skriver spelet i konsolen om en fras saknar inspelning.)

FOLK = 'Victor Susanne Evelin Mamma Pappa Nova Hannah Oscar Max Hoho Mormor Morfar Farmor Farfar My Dennis Josefin Jonatan'.split()
HUNDAR = 'Kåda Echo Edie'.split()
KATTER = 'Elsie Spöket Bamse Chiba Yuumi Wasabi'.split()
SPOKEN = 'Berit Einar'.split()
ALLA = FOLK + HUNDAR + KATTER + SPOKEN
TAL = 'En Två Tre Fyra Fem Sex Sju Åtta Nio Tio'.split()
FARG = 'Röd Orange Gul Grön Turkos Blå Lila Rosa'.split()
TAG = 'björnen kaninen hunden katten grisen grodan räven ugglan fåret kon'.split()  # samma ordning som PASSENGERS i js/toys.js
gem = str.lower

FRASER = [
    # namnen, och när någon tittar ut genom fönstret
    *ALLA, *(f'Hej, {n}!' for n in ALLA), 'Ingen hemma!', 'Bu!', 'Jultomten',
    # siffror och färger
    *TAL, 'Ett', *FARG,
    *(f'{n},' for n in TAL[:5]),  # med komma: snabbt, när spelet räknar upp saker i takt (js/games/count.js)
    # gatan
    'Fiska', 'Plocka äpplen', 'Biltvätt', 'Tittut', 'Lägg ved', 'Göteborg', 'Tyringe', 'Fågelsudd',
    'Vit bil', 'Röd bil', *(f'{c} ballong' for c in 'Röd Blå Gul Grön Lila Rosa Orange'.split()),
    'Morfar i blåa lastbilen', 'Farfar i gröna traktorn', 'Farfar i gula grävmaskinen', 'Farmor i gula bussen',
    'Igelkott', 'Räv', 'Hare', 'Tre ankor!', 'Flickan med flätorna', 'Draken',
    # rummen
    'God natt!', 'Fem! Vilket högt torn!', 'Oj, det rasade!', *(f'Klockan är {t}!' for t in 'ett två tre fyra fem sex'.split()),
    'Fiskarna äter!', *(f'{k} leker med garnet!' for k in KATTER), *(f'{c} godis!' for c in 'Rött Gult Grönt Blått Rosa Orange Lila'.split()),
    'Spindel!', 'Bok', *(f'Nu åker {a} och {b} tåg!' for i, a in enumerate(TAG) for b in TAG[i + 1:]),
    # det som sägs i flera spel
    'Hund', 'Katt', 'Ko', 'Gris', 'Groda', 'Anka', 'Häst', 'Kanin', 'Uggla', 'Fisk',
    'Elefant', 'Giraff', 'Sköldpadda', 'Snigel', 'Ekorre', 'Tupp', 'Fjäril', 'Kvack!', 'Båt!', 'Krabba!',
    # pussel, bubblor, xylofon
    'Lägg pusslet!', 'Pusslet är klart!', 'Bra!', 'Där ja!', 'Rätt!', 'Tryck på bubblorna!', 'Tryck där det lyser!',
    *(f'Bravo! {s}!' for s in ('Broder Jakob', 'Gubben Noak', 'Blinka lilla stjärna', 'Imse vimse spindel', 'Bjällerklang')),
    # former och storlekar
    'Röd cirkel', 'Blå fyrkant', 'Gul triangel', 'Orange stjärna', 'Rosa hjärta', 'Grön diamant', 'Lila måne', 'Turkos droppe', 'Lägg formen på rätt plats!',
    'Stor', 'Liten', 'Stor och liten', 'Den är stor', 'Den är liten', 'Bra sorterat!', 'Lägg i rätt låda!',
    # grävmaskinen, djuren, lastbilen
    'Gräv i jorden!', 'Ett ben', 'En diamant', 'En stjärna', 'En larv', 'En morot', 'En peng', 'En snäcka', 'En krona', 'En svamp', 'En nyckelpiga', 'En nalle', 'En dinosaurie',
    'Djuren är hungriga! Ge dem mat!', 'En fisk', 'Ett äpple', 'Gräs', 'Majs', 'Vete', 'En blomma',
    *(f'{d} är mätt!' for d in 'Edie Bamse Kon Kaninen Hästen Hönan Grisen Fåret'.split()),
    'Lasta lastbilen!', 'Nu kör morfar!', 'Låda', 'Äpple', 'Morot', 'Nalle', 'Boll', 'Banan', 'Paket', 'Ved', 'Jordgubbe', 'Saft', 'Potatis',
    # spöken, fiske, äpplen
    'Vem gömmer sig under lakanet?', 'Bu! Berit!', 'Bu! Einar!', 'Du hittade alla spöken!',
    'Fiska! Tryck på fiskarna.', 'Tryck på fiskarna!', *(f'Fånga {gem(n)} fiskar!' for n in TAL[2:6]), *(f'{n} fiskar!' for n in TAL[2:6]),
    'Dra äpplena till korgen!', 'Dra äpplet till korgen!', *(f'{n} äpplen!' for n in TAL[2:7]),
    # tittut, tvätten, veden
    'Vem gömmer sig?', 'Vilka gömmer sig i buskarna?', 'Tryck på en buske!', 'Ingen här! En fjäril.', 'Du hittade alla!',
    *(f'Tittut! {a}!' for a in ('En räv', 'En kanin', 'En igelkott', 'En uggla', 'En ekorre', 'En björn', 'En groda', 'Ett rådjur')),
    *(f'Tittut! {n}!' for n in 'Pappa Mamma Nova Mormor Morfar Farmor Farfar Kåda Echo Evelin Hoho Bamse'.split()),
    'Bilen är smutsig! Tvätta den!', 'Gnugga bort leran!', *(f'{c} bil, ren och fin!' for c in 'Blå Röd Gul Grön Rosa Vit'.split()),
    'Lägg veden i vedboden!', 'Vilken fin vedtrave!',
    # memory, måla, skuggor
    'Hitta två som är lika!', 'Du hittade alla par!', 'Välj en färg och måla!', 'Tryck på bilden och måla!',
    'Så fina ballonger!', 'Så god glass!', 'Så fin fisk!', 'Så fin båt!', 'Så fint hus!', 'Så fin svamp!', 'Så fin blomma!', 'Så fin snögubbe!', 'Så fin bil!', 'Så fint tåg!', 'Så fin fjäril!', 'Så fin sköldpadda!',
    'Var är skuggan?', 'Dra till rätt skugga!', 'Alla hittade sin skugga!',
]

# Så här uttalas de ord som rösten annars säger fel (ljudskrift, ˈ står precis före den betonade vokalen; bara tecken i KAN i rost.py).
# Låter ett namn fel? Ändra här och kör rost.py igen.
UTTAL = {
    # namnen
    'nova': 'nˈoːva', 'echo': 'ˈɛkuː', 'edie': 'ˈiːdiː', 'elsie': 'ˈɛlsiː', 'hannah': 'hˈana', 'hoho': 'hˈoːhoː', 'yuumi': 'jˈuːmiː', 'wasabi': 'vasˈɑːbiː',
    'berit': 'bˈeːrɪt', 'einar': 'ˈɛjnar', 'dennis': 'dˈɛnɪs', 'mormor': 'mˈʊrmuːr', 'morfar': 'mˈʊrfar', 'farmor': 'fˈarmˌuːr',
    # sj-ljudet: rösten har inte lärt sig tecknet för det (ɧ), så det byggs av sch (ʃ) och ett mörkare väsljud (x)
    'sju': 'xʃxˈʉː', 'stjärna': 'ʃxˈɛːrna', 'sköldpadda': 'ʂxxˈœldpˌada', 'giraff': 'ʃxɪrˈaf', 'grävmaskinen': 'ɡrˈɛːvmaxʃxˌiːnən', 'orange': 'ɔrˈanʃ',
    # siffror och färger
    'fem': 'fˈɛm', 'gul': 'ɡˈʉːl', 'turkos': 'tɵrkˈoːs', 'rosa': 'rˈoːsa',
    # platser och saker
    'göteborg': 'jøːtɛbˈɔrj', 'fågelsudd': 'fˈoːɡəlsˌɵd', 'biltvätt': 'bˈiːltvˌɛt', 'ballong': 'balˈɔŋ', 'ballonger': 'balˈɔŋər',
    'triangel': 'trɪˈaŋəl', 'diamant': 'diːjamˈant', 'hjärta': 'jˈɛrta', 'jorden': 'jˈuːrdən', 'bubblorna': 'bˈɵblˌuːrna', 'buskarna': 'bˈɵskˌarna', 'blomma': 'blˈʊma', 'buske': 'bˈɵskə', 'vedboden': 'vˈeːdbˌuːdən', 'vedtrave': 'vˈeːdtrˌɑːvə',
    'sorterat': 'sɔrtˈeːrˌat', 'god': 'ɡʊ',
    # djur
    'hare': 'hˈɑːrə', 'elefant': 'ɛləfˈant', 'dinosaurie': 'diːnuːsˈaʉriːjə', 'rådjur': 'rˈoːjʉːr', 'björn': 'bjˈøːrn', 'björnen': 'bjˈøːrnən', 'fiskarna': 'fˈɪskˌarna',
}
# ord som betonas när de står ensamma eller sist i meningen
SIST = {'ett': 'ˈɛt', 'en': 'ˈɛn'}
