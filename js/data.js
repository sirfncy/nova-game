// ============================================================
//  Här definierar du husen och familjerna.
//  Byt ut egenskaper när du har riktiga bilder:
//    house.image   -> bild på huset (ersätter ritat hus), t.ex. 'assets/houses/mormor.png'
//    person.image  -> bild på personen (genomskinlig PNG), t.ex. 'assets/people/mormor.png'
//    house.photo   -> foto till pusslet, t.ex. 'assets/photos/mormor.jpg' (house.photos = lista, slumpas)
//    kind: 'dog' ger hundkropp; house.pictures = ritade pussel ('family','echo','kada','meadow','cat','fish')
//  game: 'puzzle' | 'bubbles' | 'xylophone' | 'shapes'
//  style: 'cottage' | 'tall' | 'flat' | 'barn' | 'villa' | 'tower'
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

export const HOUSES = [
  {
    id: 'nova', style: 'villa', pet: CHARACTERS.kada, wall: '#cdd6e8', roof: '#2b2d33', door: '#fbfbf8',
    room: { wall: '#fff0f3', floor: '#e3b490', theme: 'nova' },
    game: 'puzzle', photos: ['assets/photos/nova1.jpg', 'assets/photos/nova2.jpg', 'assets/photos/nova3.jpg'], image: null,
    family: [CHARACTERS.mamma, CHARACTERS.nova, CHARACTERS.pappa, CHARACTERS.kada, CHARACTERS.echo]
  },
  {
    id: 'mormor', style: 'tower', car: { kind: 'suv', color: '#fbfbf8', label: 'Volvo' }, wall: '#b23a2e', roof: '#5b2a24', door: '#f4efe4',
    room: { wall: '#fbeee6', floor: '#c9a582', theme: 'mormor' },
    game: 'bubbles', photo: null, image: null,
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
    id: 'farmor', style: 'pool', scale: 0.78, signX: 0.375, car: { kind: 'tesla', color: '#d8232a', label: 'Tesla' }, wall: '#c3c7ce', roof: '#4a4d56', door: '#fff3e0',
    room: { wall: '#ffd9d3', floor: '#d9a27a', theme: 'farmor' },
    game: 'shapes', photo: null, image: null,
    family: [
      // Efter referensfoto: vinterkläder, hon med pannband/glasögon/stor glad min, han med mössa och stort grått skägg.
      { name: 'Farmor', skin: '#f3cdb3', hair: '#b88f63', hairStyle: 'shoulder', wavy: true, hat: 'headband', hatColor: '#a9abb0',
        eyes: '#7b9bb0', lashes: true, smile: 'grin', cheeksStrong: true,
        glasses: true, glassesColor: '#b8a47e', glassesWidth: 1.3,
        shirt: '#243449', puffy: true, sleeves: 'long', scarf: '#bcbfc5', gloves: '#2a2a2f',
        pants: '#6d7558', shoes: '#3a3532', broad: 1.2, size: 1, image: null },
      { name: 'Farfar', skin: '#f0c4a2', hair: '#dcdce1', hat: 'beanie', hatColor: '#1f3338', hatBand: '#9a9b94', beard: true,
        eyes: '#6c9bc4', smile: 'smile',
        shirt: '#7d5a34', fleece: true, zip: '#f28a1e', sleeves: 'long', broad: 1.28,
        pants: '#574738', cargo: true, shoes: '#2b2622', size: 1.06, image: null },
      { name: 'Spöket', kind: 'cat', coat: '#8a5a3a', stripe: '#5c3a22', chest: '#ecd8bd', eyeColor: '#d9c24a', size: 0.5, image: null }
    ]
  }
];
