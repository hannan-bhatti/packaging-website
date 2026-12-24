export const PRODUCTS = [
  { id: 'slotted-carton', name: 'Slotted carton', short: 'The everyday shipping box. It arrives flat and closes with one strip of tape.',
    long: 'Four walls, eight flaps, one glued edge. This is the box most factories mean when they say carton. It ships flat, so a truck carries thousands of them at once.',
    specs: [['Style', 'FEFCO 0201'], ['Board', '3, 5 or 7 ply'], ['Print', 'Up to 4 colours'], ['Good for', 'Garments, food packs, spare parts']] },
  { id: 'export-box', name: 'Export box', short: '7 ply board for heavy loads and long weeks at sea.',
    long: 'Three waves of fluting instead of one. We use it when a box is going to sit at the bottom of a container stack, or when what is inside weighs more than a person should lift.',
    specs: [['Style', 'FEFCO 0201, strapped'], ['Board', '7 ply'], ['Print', 'Up to 2 colours'], ['Good for', 'Motors, tools, sanitary fittings']] },
  { id: 'fruit-tray', name: 'Fruit tray', short: 'Open top, with vents and hand holes. Stacks without crushing the fruit.',
    long: 'The raised corners carry the weight of the tray above, so the kinnow underneath never feels it. Vents on every side let cold air through.',
    specs: [['Style', 'Die-cut open tray'], ['Board', '5 ply'], ['Print', 'Up to 4 colours'], ['Good for', 'Kinnow, mango, dates, vegetables']] },
  { id: 'die-cut-mailer', name: 'Mailer', short: 'Locks shut without tape. Neat enough to hand to a customer.',
    long: 'Cut on a steel die so every tab lines up. It folds in a few seconds and stays closed by itself, which matters when you are packing hundreds of orders a day.',
    specs: [['Style', 'FEFCO 0427'], ['Board', '3 ply, fine flute'], ['Print', 'Up to 4 colours, inside too'], ['Good for', 'Online orders, samples, gift sets']] },
  { id: 'dividers', name: 'Dividers', short: 'Slotted pads that stop bottles and jars knocking together.',
    long: 'Two sets of strips that slide into each other and stand up on their own. Tell us the bottle size and how many go in a box, and we cut the cells to fit.',
    specs: [['Style', 'FEFCO 0933'], ['Board', '3 ply'], ['Print', 'None needed'], ['Good for', 'Syrup bottles, jars, glassware']] },
  { id: 'sheets-and-rolls', name: 'Sheets and rolls', short: 'Flat board cut to size, and soft rolls for wrapping.',
    long: 'Sheets go between layers on a pallet or under a machine. Single-face rolls have a wave on one side only, so they bend around furniture, tiles and anything with corners.',
    specs: [['Style', 'Cut sheets, single-face rolls'], ['Board', '2, 3 or 5 ply'], ['Print', 'Plain'], ['Good for', 'Layer pads, wrapping, floor cover']] },
];

export const STEPS = [
  { id: 'roll', tab: 'Roll', title: 'It starts as a roll', text: 'Kraft paper, bought by weight. Heavier paper goes on the outside, where the knocks land.' },
  { id: 'board', tab: 'Board', title: 'The wave makes it strong', text: 'One wavy sheet glued between two flat ones is 3 ply. Add another wave for 5, and another for 7.' },
  { id: 'print', tab: 'Print', title: 'Your name goes on', text: 'Water-based ink, rolled straight onto the board. One colour is plenty for most cartons. We can run four.' },
  { id: 'cut', tab: 'Cut', title: 'One press, one blank', text: 'Solid lines cut. Dashed lines fold. A 400 × 300 × 300 carton needs a sheet about 1.4 metres long.' },
  { id: 'fold', tab: 'Fold', title: 'Flat sheet, square corners', text: 'Folded and glued down one edge. It leaves us flat, and your packing table does the rest.' },
  { id: 'stack', tab: 'Stack', title: 'Filled, stacked, gone', text: '27 of these fit on one pallet, three high. Straps hold them together until the container is opened.' },
];

export const PLIES = [
  { n: 3, name: '3 ply', thick: 'about 3 to 4 mm', load: 'up to about 10 kg', use: 'Garments, medicine, online orders, inner boxes', waves: 1 },
  { n: 5, name: '5 ply', thick: 'about 6 to 7 mm', load: 'about 10 to 25 kg', use: 'Food packs, fruit, tiles, most export cartons', waves: 2 },
  { n: 7, name: '7 ply', thick: 'about 10 to 12 mm', load: '25 kg and more', use: 'Motors, machine parts, long sea freight', waves: 3 },
];

export const INDUSTRIES = [
  { id: 'textile', name: 'Textile and garments', product: 'slotted-carton', photo: 'textile', need: 'Buyers abroad check carton size, print and strength before they check the shirts.', fit: 'Slotted cartons in 5 ply, with the buyer\'s shipping marks printed exactly as their manual says.' },
  { id: 'fruit', name: 'Fruit and vegetables', product: 'fruit-tray', photo: 'fruit', need: 'Cold rooms are damp, and damp board gets soft.', fit: '5 ply trays with raised corners, side vents and paper chosen for cold storage.' },
  { id: 'food', name: 'Food and drinks', product: 'slotted-carton', need: 'Biscuits, oil and juice move fast, so boxes have to arrive on the day and run on the packing line.', fit: '3 and 5 ply cartons, delivered flat in counted bundles.' },
  { id: 'pharma', name: 'Medicine', product: 'dividers', need: 'Glass bottles break against each other long before the box gives way.', fit: '3 ply cartons with dividers cut to the bottle, and clear space for batch numbers.' },
  { id: 'engineering', name: 'Fans, motors and parts', product: 'export-box', need: 'Metal is heavy and has sharp corners.', fit: '7 ply boxes with straps, plus sheets inside where the edges press.' },
  { id: 'online', name: 'Online shops', product: 'die-cut-mailer', need: 'The box is the only part of your shop a customer ever touches.', fit: 'Mailers that close without tape, printed inside and out.' },
];

export const FAQ = [
  ['What is the difference between 3, 5 and 7 ply cartons?', 'Ply counts the sheets of paper in the board. 3 ply has one wavy layer and suits loads up to about 10 kg, 5 ply has two and carries about 10 to 25 kg, and 7 ply has three and is used for heavier goods and sea freight.'],
  ['How do I measure a carton?', 'Measure the inside, in millimetres, in this order: length, width, height. Length is the longer side of the opening. If you already have a box you like, measure that.'],
  ['What do you need to give me a price?', 'The size, the ply, how many you want, how many print colours and the delivery city. If you do not know the ply, tell us what goes inside and what it weighs.'],
  ['Can I get a sample first?', 'Yes. A plain sample in your size is cut by hand so you can pack it, stack it and drop it before any printing plate is made.'],
  ['Do cartons arrive flat?', 'Yes. They are folded, glued down one side and tied in bundles, which saves most of the truck space. You open them, tape the bottom and fill them.'],
];
