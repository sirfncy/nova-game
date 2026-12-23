// ============================================================
//  Här definierar du husen och familjerna.
//  Byt ut egenskaper när du har riktiga bilder:
//    house.image   -> bild på huset (ersätter ritat hus), t.ex. 'assets/houses/mormor.png'
//    person.image  -> bild på personen (genomskinlig PNG), t.ex. 'assets/people/mormor.png'
//    house.photo   -> foto till pusslet, t.ex. 'assets/photos/mormor.jpg' (house.photos = lista, slumpas)
//    kind: 'dog' | 'cat' | 'ghost' ger hundkropp, kattkropp eller spöke. En katt med ghost: true är en spökkatt (Bamse)
//    house.pictures = ritade pussel ('family','echo','kada','meadow','cat','fish')
//  game: 'puzzle' | 'bubbles' | 'xylophone' | 'shapes' | 'digger' | 'feed' | 'count' | 'trucks'
//  style: 'cottage' | 'tall' | 'flat' | 'barn' | 'villa' | 'redhouse' | 'bungalow' | 'gambrel' | 'gbg'
//  place: ortsnamn som visas på en skylt före huset · upstairs: personer på övervåningen
//  size:  1 = vuxen, 0.65 = barn, 0.45 = bebis
// ============================================================
// Alla ritas i stilen "mjuk & rund" (art.js). Se kommentaren vid softPersonSVG för alla egenskaper.
// Byt mot riktiga bilder via image.
export const CHARACTERS = {
  mamma: { name: 'Mamma', skin: '#f3cdb0', hair: '#e9c886', hairStyle: 'long', wavy: true, eyes: '#4f86b8', lashes: true, freckles: true,
    shades: '#3a2a26', outfit: 'dress', shirt: '#a9b59f', pleats: true, necklace: true, tattoo: 'right', tattooDesign: 'compass', watch: '#d6a640', watchSide: 'left', eyeSize: 1.25,
    shoes: '#e8d2c2', size: 1, image: null },
  pappa: { name: 'Pappa', skin: '#f1c7a3', hair: '#3b291f', hat: 'cap-back', hatColor: '#1c1c21', stubble: true,
    necklace: true, tattoo: 'right', watch: true, shirt: '#f7f4ed', legs: 'shorts', pants: '#26262c', shoes: '#ffffff', size: 1.05, image: null },
  nova: { name: 'Nova', kid: true, skin: '#f6d3b8', hair: '#ecd49c', hairStyle: 'bob', eyes: '#4f86b8', shades: '#c9b7e6', cheeksStrong: true,
    outfit: 'ruffle', shirt: '#dccfee', print: 'flowers', pants: '#f2b8c6', shoes: '#ece4de', bow: '#f3c3a4', size: 0.74, image: null },
  kada: { name: 'Kåda', kind: 'dog', coat: '#2a2730', merle: '#6d7586', ear: '#2a2730', blaze: '#ffffff', chest: '#ffffff', cheek: '#b5652e',
    nose: '#1d1b1f', freckles: '#b9805c', eyeColor: '#6a3b1f', size: 0.8, image: null },
  echo: { name: 'Echo', kind: 'dog', coat: '#d8b08a', merle: '#a8693f', ear: '#7a4a2e', ear2: '#c08a5c', blaze: '#fff6ec', chest: '#fffaf3',
    cheek: '#c9935f', brow: null, nose: '#8a4f3a', eyeColor: '#4a2a18', patchEye: true, tongue: false, size: 0.55, image: null }
};

// street: vilken gata huset ligger på ('west' | 'home' | 'tyringe' | 'gbg'). Hus utan street visas inte (mormor, farmor).
export const HOUSES = [
  // ---------- Längst till vänster: Victor, Susanne och dottern Evelin (efter foto) ----------
  {
    id: 'victor', street: 'west', style: 'tall', wall: '#5b6b7a', roof: '#2b2d33', door: '#f2d36b',
    room: { wall: '#efe9f7', floor: '#c9a27c', theme: 'victor' },
    game: 'bubbles', image: null,
    family: [
      { name: 'Victor', skin: '#f0c2a4', hair: '#4a3426', hairStyle: 'long', eyes: '#6f8fa8', beard: true, smile: 'smile',
        shirt: '#2a2a31', pants: '#26262c', shoes: '#1c1c21', watch: '#2a2a2f', broad: 1.15, size: 1.08, image: null },
      { name: 'Susanne', skin: '#f6dccb', hair: '#1c1a20', hairStyle: 'bob', eyes: '#5a4a44', lashes: true, smile: 'smile',
        glasses: true, glassesStyle: 'square', glassesColor: '#1d1a1a', glassesWidth: 1.6,
        shirt: '#24242a', scarf: '#1d1d22', pants: '#1d1d22', shoes: '#26262c', size: 1, image: null },
      { name: 'Evelin', kid: true, skin: '#f8d9c4', hair: '#f0d9a0', hairStyle: 'short', eyes: '#6f9fc8', cheeksStrong: true, smile: 'grin',
        shirt: '#f2a3b8', scarf: '#1d1d22', pants: '#f6c6d2', shoes: '#ece4de', size: 0.66, image: null }
    ]
  },
  {
    id: 'nova', street: 'home', style: 'villa', pet: CHARACTERS.kada, wall: '#cdd6e8', roof: '#2b2d33', door: '#fbfbf8',
    room: { wall: '#fff0f3', floor: '#e3b490', theme: 'nova' },
    game: 'puzzle', photos: ['assets/photos/nova1.jpg', 'assets/photos/nova2.jpg', 'assets/photos/nova3.jpg'], image: null,
    family: [CHARACTERS.mamma, CHARACTERS.nova, CHARACTERS.pappa, CHARACTERS.kada, CHARACTERS.echo]
  },
  // ---------- Göteborg: Hannah, Oscar, Max och katten Elsie – Hoho på ovanvåningen (efter foto) ----------
  {
    id: 'gbg', street: 'gbg', place: 'Göteborg', roundPool: true, style: 'gbg', car: { kind: 'tesla', color: '#ece9e2', label: 'Bil' }, wall: '#c6cbd1', roof: '#b4483a', door: '#f7f2e4',
    room: { wall: '#f3f6fa', floor: '#c99a6e', theme: 'gbg' },
    game: 'xylophone', image: null,
    pet: { name: 'Elsie', kind: 'cat', coat: '#9a9fa6', chest: '#dcdfe3', stripe: '#7d828a', eyeColor: '#7fbf4a', size: 0.5 },
    family: [
      { name: 'Hannah', skin: '#f3cdb0', hair: '#e2c27e', hairStyle: 'bun', eyes: '#6fa0c8', lashes: true, wreath: ['#4a5fd6', '#ff9ec4', '#4a5fd6', '#c56be0', '#ff8fb8', '#4a5fd6', '#7a8cf0', '#4a5fd6', '#c56be0'], outfit: 'tank', shirt: '#fbf5f0', print: 'flowers', necklace: true, legs: 'skirt', pleats: true, pants: '#1d1d22', shoes: '#c9a98a', size: 1, image: null },
      { name: 'Oscar', kid: true, skin: '#f6d3b8', hair: '#f0dca0', hairStyle: 'short', eyes: '#4f86b8', shirt: '#fbfbf8', collar: true, legs: 'shorts', pants: '#1f2a44', shoes: '#f6d3b8', size: 0.8, image: null },
      { name: 'Max', kid: true, skin: '#f6d3b8', hair: '#e6c98a', hairStyle: 'short', eyes: '#4f86b8', cheeksStrong: true, smile: 'grin', shirt: '#fbfbf8', collar: true, legs: 'shorts', pants: '#d9c4a0', shoes: '#3a4a3a', size: 0.72, image: null },
      { name: 'Elsie', kind: 'cat', coat: '#9a9fa6', chest: '#dcdfe3', stripe: '#7d828a', eyeColor: '#7fbf4a', size: 0.46, image: null }
    ],
    // Ovanvåningen: Hoho sitter ensam i fåtöljen med gin och smörgåstårta
    upTheme: 'lounge',
    upstairs: [
      { name: 'Hoho', skin: '#f2c3a2', hair: '#7a5a3c', hairStyle: 'short', eyes: '#4f6f8f', smile: 'grin', shirt: '#f6efe2', print: 'leopard', inner: '#f4b942', sleeves: 'long', pants: '#232a3d', shoes: '#1c2233', broad: 1.55, belly: true, size: 1.05, image: null }
    ]
  },
  {
    id: 'mormor', street: 'gbg', style: 'redhouse', car: { kind: 'suv', color: '#fbfbf8', label: 'Volvo' }, wall: '#b23a2e', roof: '#5a2a24', door: '#f4efe4',
    room: { wall: '#fbeee6', floor: '#c9a582', theme: 'mormor' },
    game: 'trucks', photo: null, image: null, tractor: true,
    family: [
      { name: 'Mormor', skin: '#f1c3a3', hair: '#a8603c', hairStyle: 'bob', eyes: '#6f9fc8', lashes: true, smile: 'grin',
        glasses: true, glassesStyle: 'square', glassesColor: '#1d1a1a', glassesWidth: 2.4,
        shirt: '#fbfaf6', print: 'breton', stripeColor: '#1f2433', sleeves: 'long', legs: 'skirt', pants: '#1f2a3d',
        necklace: '#c9ccd2', pendant: 'ring', shoes: '#f4f1ea', size: 1, image: null },
      { name: 'Morfar', skin: '#efc2a2', hair: '#8e8e95', hairStyle: 'short', eyes: '#6a7f95',
        glasses: true, glassesStyle: 'square', glassesColor: '#4a4644', glassesWidth: 1.4,
        shirt: '#4d6a80', collar: true, sleeves: 'long', pants: '#23272f', watch: '#c9ccd2', shoes: '#3a3330', size: 1.06, image: null }
    ]
  },
  {
    id: 'farmor', street: 'tyringe', style: 'bungalow', pool: true, car: { kind: 'tesla', color: '#d8232a', label: 'Tesla' }, wall: '#4a5566', roof: '#2b2f36', door: '#fbfbf8',
    room: { wall: '#ffd9d3', floor: '#d9a27a', theme: 'farmor' },
    game: 'digger', photo: null, image: null,
    family: [
      // Efter referensfoto: vinterkläder, hon med pannband/glasögon/stor glad min, han med mössa och stort grått skägg.
      { name: 'Farmor', skin: '#f3cdb3', hair: '#b88f63', hairStyle: 'shoulder', wavy: true, hat: 'headband', hatColor: '#a9abb0',
        eyes: '#7b9bb0', lashes: true, smile: 'grin', cheeksStrong: true,
        glasses: true, glassesColor: '#b8a47e', glassesWidth: 1.3,
        shirt: '#243449', puffy: true, sleeves: 'long', scarf: '#bcbfc5', gloves: '#2a2a2f',
        pants: '#6d7558', shoes: '#3a3532', broad: 1.2, size: 1, image: null },
      { name: 'Spöket', kind: 'cat', coat: '#8a5a3a', stripe: '#5c3a22', chest: '#ecd8bd', eyeColor: '#d9c24a', size: 0.5, image: null }
    ],
    // Ovanvåningen renoveras – där står farfar och hamrar
    upstairs: [
      { name: 'Farfar', skin: '#f0c4a2', hair: '#dcdce1', hat: 'beanie', hatColor: '#1f3338', hatBand: '#9a9b94', beard: true,
        eyes: '#6c9bc4', smile: 'smile',
        shirt: '#7d5a34', fleece: true, zip: '#f28a1e', sleeves: 'long', broad: 1.28,
        pants: '#574738', cargo: true, shoes: '#2b2622', size: 1.06, image: null }
    ]
  },
  // ---------- Tyringe: My, Dennis, hunden Edie (röd/vit) och två orange katter – efter foto. Bamse är död och är med som en snäll spökkatt ----------
  {
    id: 'tyringe', street: 'tyringe', place: 'Tyringe', style: 'gambrel', pet: { name: 'Edie', kind: 'dog', coat: '#9a4f2c', ear: '#7a3a1e', blaze: '#ffffff', chest: '#ffffff', cheek: '#b56a3e', brow: null, nose: '#5a3424', eyeColor: '#6a3b1f', size: 0.7 },
    poop: true, wall: '#f1e6b4', roof: '#3d2c27', door: '#fbfbf8',
    room: { wall: '#fff6dc', floor: '#d8b48c', theme: 'tyringe' },
    game: 'feed', image: null,
    family: [
      { name: 'My', skin: '#f2c9ad', hair: '#5a3a26', hairStyle: 'long', wavy: true, eyes: '#6a7f6a', lashes: true, shirt: '#3d6f96', collar: true, sleeves: 'long', print: 'flowers', legs: 'pants', pants: '#1f1f24', shoes: '#26262c', size: 1, image: null },
      { name: 'Dennis', skin: '#f0c2a4', hair: '#c0703a', hairStyle: 'bald', beard: true, eyes: '#5f7f9a', glasses: true, glassesStyle: 'square', glassesColor: '#1d1a1a', glassesWidth: 2, shirt: '#24242a', puffy: true, zip: '#c43b3b', sleeves: 'long', pants: '#7fa3c8', shoes: '#26262c', tattoo: 'right', size: 1.06, image: null },
      { name: 'Edie', kind: 'dog', coat: '#9a4f2c', ear: '#7a3a1e', blaze: '#ffffff', chest: '#ffffff', cheek: '#b56a3e', brow: null, nose: '#5a3424', eyeColor: '#6a3b1f', size: 0.6, image: null },
      { name: 'Bamse', kind: 'cat', ghost: true, coat: '#e8913a', stripe: '#c0661f', chest: '#fbe9d2', eyeColor: '#d9c24a', size: 0.46, image: null },
      { name: 'Chiba', kind: 'cat', coat: '#f0a654', stripe: '#cf7a2c', chest: '#fff3e0', eyeColor: '#8fbf4a', size: 0.42, image: null }
    ]
  },
  // ---------- Tyringe: Josefin, Jonatan och katterna Yuumi och Wasabi (efter foto). Godis! Källare med datorer och spel ----------
  {
    id: 'tyringe2', street: 'tyringe', style: 'brick', wall: '#f4f2ee', roof: '#3b3f48', door: '#4d6a3c',
    room: { wall: '#eef6ff', floor: '#cfa77f', theme: 'tyringe2' },
    game: 'shapes', image: null,
    family: [
      { name: 'Josefin', skin: '#f3cdb0', hair: '#b98f66', hairStyle: 'bun', eyes: '#6f8f5f', lashes: true, cheeksStrong: true, smile: 'grin',
        glasses: true, glassesColor: '#e6b9bd', glassesWidth: 1.5, outfit: 'dress', shirt: '#f4685a', necklace: '#e9d6a8', tattoo: 'right',
        shoes: '#e8d2c2', size: 1, image: null },
      { name: 'Yuumi', kind: 'cat', coat: '#2b2523', stripe: '#6b4326', chest: '#e8913a', ear: '#e8913a', eyeColor: '#d9b24a', size: 0.48, image: null },
      { name: 'Wasabi', kind: 'cat', coat: '#ec9a45', stripe: '#c8681f', chest: '#fdebd3', eyeColor: '#8fbf4a', size: 0.46, image: null }
    ],
    // Källaren: datorer, sällskapsspel och godis. Den första i listan sitter i gamingstolen och spelar (js/gamer.js).
    basement: [
      { name: 'Jonatan', skin: '#f1c7a3', hair: '#b08a5c', hairStyle: 'short', eyes: '#5f7f9a', smile: 'smile', stubble: true,
        glasses: true, glassesColor: '#2b2b30', glassesWidth: 1.1, shirt: '#5d6b3a', collar: true, sleeves: 'long', watch: '#c9ccd2', watchSide: 'left',
        legs: 'shorts', pants: '#cba97a', shoes: '#ffffff', broad: 1.15, size: 1.08, image: null }
    ]
  },
  // ---------- Längst till höger: spökhuset med snälla spöken och ett spökspel ----------
  {
    id: 'ghost', street: 'tyringe', style: 'haunted', wall: '#5b4a82', roof: '#2e2547', door: '#2b2040',
    room: { wall: '#d3c6ec', floor: '#8d7bab', theme: 'ghost' },
    game: 'ghosts', image: null,
    family: [
      { name: 'Berit', kind: 'ghost', tint: '#ffd6e8', acc: 'bow', mouth: 'smile', size: 1.05, image: null },
      { name: 'Einar', kind: 'ghost', tint: '#ffffff', mouth: 'smile', size: 1.05, image: null }
    ]
  }
];
