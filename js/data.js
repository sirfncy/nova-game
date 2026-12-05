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
    id: 'nova', style: 'villa', wall: '#cdd6e8', roof: '#2b2d33', door: '#fbfbf8',
    room: { wall: '#fff0f3', floor: '#e3b490' },
    game: 'puzzle', pictures: ['family', 'echo', 'kada'], image: null,
    family: [CHARACTERS.mamma, CHARACTERS.nova, CHARACTERS.pappa, CHARACTERS.kada, CHARACTERS.echo]
  },
  {
    id: 'mormor', style: 'tower', wall: '#b23a2e', roof: '#5b2a24', door: '#3f5f73',
    room: { wall: '#fbeee6', floor: '#c9a582' },
    game: 'puzzle', picture: 'meadow', photo: null, image: null,
    family: [
      { name: 'Mormor', skin: '#f1c3a3', hair: '#a8603c', hairStyle: 'pixie', eyes: '#6f9fc8', lashes: true, smile: 'grin',
        glasses: true, glassesStyle: 'square', glassesColor: '#1d1a1a', glassesWidth: 2.4,
        shirt: '#fbfaf6', print: 'breton', stripeColor: '#1f2433', sleeves: 'long', legs: 'skirt', pants: '#1f2a3d',
        necklace: '#c9ccd2', pendant: 'ring', shoes: '#f4f1ea', size: 1, image: null },
      { name: 'Morfar', skin: '#efc2a2', hair: '#8e8e95', hairStyle: 'short', eyes: '#6a7f95',
        glasses: true, glassesStyle: 'square', glassesColor: '#4a4644', glassesWidth: 1.4,
        shirt: '#4d6a80', collar: true, sleeves: 'long', pants: '#23272f', watch: '#c9ccd2', shoes: '#3a3330', size: 1.06, image: null }
    ]
  },
  {
    id: 'moster', style: 'tall', wall: '#cde9f7', roof: '#5b7fd1', door: '#f4a261',
    room: { wall: '#dff2fb', floor: '#c9a27a' },
    game: 'bubbles', photo: null, image: null,
    family: [
      { name: 'Moster', skin: '#e9b98f', hair: '#6b4328', hairStyle: 'curly', shirt: '#ffd23f', pants: '#5b6fa8', lashes: true, size: 1, image: null },
      { name: 'Kusinen', kid: true, skin: '#e9b98f', hair: '#6b4328', hairStyle: 'pigtails', outfit: 'dress', shirt: '#ff8fab', shoes: '#ff8fab', size: 0.65, image: null }
    ]
  },
  {
    id: 'alma', style: 'flat', wall: '#d6f0c8', roof: '#4aa37a', door: '#ef6f8e',
    room: { wall: '#e6f7da', floor: '#d9b48a' },
    game: 'xylophone', photo: null, image: null,
    family: [
      { name: 'Mamma', skin: '#f3cfb0', hair: '#c98b4a', hairStyle: 'long', shirt: '#4d96ff', pants: '#3d4a78', lashes: true, size: 1, image: null },
      { name: 'Pappa', skin: '#f3cfb0', hair: '#4a3426', hairStyle: 'short', sideburns: true, shirt: '#e86a5c', pants: '#3d4a78', size: 1.05, image: null },
      { name: 'Alma', kid: true, skin: '#f3cfb0', hair: '#c98b4a', hairStyle: 'bun', outfit: 'dress', shirt: '#ffb347', shoes: '#ff8fab', smile: 'tongue', cheeksStrong: true, size: 0.62, image: null }
    ]
  },
  {
    id: 'farmor', style: 'barn', wall: '#f7a8a0', roof: '#8c5a3c', door: '#fff3e0',
    room: { wall: '#ffd9d3', floor: '#d9a27a' },
    game: 'shapes', photo: null, image: null,
    family: [
      { name: 'Farmor', skin: '#f3cfb0', hair: '#bdbdc9', hairStyle: 'bun', outfit: 'dress', shirt: '#ef6f8e', glasses: true, lashes: true, size: 1, image: null },
      { name: 'Farfar', skin: '#efc29c', hair: '#e5e5ea', hairStyle: 'short', sideburns: true, stubble: true, shirt: '#4aa3c9', pants: '#6b5a48', sleeves: 'long', size: 1.04, image: null }
    ]
  }
];
