// All the words. n = name, p = plain, t = technical.
const P = (n, p, t) => ({ n, p, t });
export const INTRO = {
  Tgears: P('The planetary gears', 'Three sets of gears ride around on the back of the flywheel. You pick a gear by stopping a drum. Nothing slides, nothing clashes.', 'Low is 2.75:1, reverse is 4:1 and high is straight through. The gears are always in mesh. Only the bands, the clutch and the brake change.'),
  Agears: P('The sliding gearbox', 'Two shafts, side by side. To change gear you slide a gear along the top shaft until its teeth drop between the teeth of a gear on the bottom one.', 'First 3.12:1, second 1.86:1, third straight through, reverse 3.75:1. No synchronizers, so the gear speeds have to match before the teeth will go in.'),
  Teng: P('The Model T engine', 'Four cylinders cast in one block, with the valves standing beside them instead of overhead. That flat lid gives it the name flathead.', '177 cubic inches (2.9 L), 3¾ in bore, 4 in stroke, 20 hp at about 1,600 rpm. Firing order 1-2-4-3.'),
  Aeng: P('The Model A engine', 'The same flathead idea, a little bigger and twice as strong, with a real water pump, a distributor and a generator.', '200.5 cubic inches (3.3 L), 3⅞ in bore, 4¼ in stroke, 40 hp at 2,200 rpm. Firing order 1-2-4-3.'),
  Tcar: P('Under the Model T', 'Engine, planetary gears and flywheel are one lump behind the radiator. One shaft runs back to the axle.', '100 in wheelbase, 1,200 to 1,650 lb, rear axle 3.64:1. No brakes on the front wheels.'),
  Acar: P('Under the Model A', 'The layout most cars used for the next fifty years: engine, clutch, gearbox, driveshaft, rear axle, and a brake on every wheel.', '103.5 in wheelbase, about 2,300 lb, rear axle 3.78:1, four-wheel mechanical drum brakes.')
};
export const PARTS = {
  flywheel: P('Flywheel', 'A heavy wheel bolted to the engine. It smooths out the four separate pushes. In the Model T it also carries the triple gears around, so it is half of the gearbox.', 'In planetary-gear terms, the flywheel is the planet carrier, and it is always the input.'),
  triple: P('Triple gears', 'Three gears fixed together as one solid piece: 27, 33 and 24 teeth. There are three of these, each on a pin on the flywheel. They ride around with it and can also spin on their pins.', 'These are the planets. All three tooth sets sit the same distance from the center, because each pair adds up to 54 teeth: 27 + 27, 33 + 21, 24 + 30.'),
  driven: P('Driven gear, 27 teeth', 'The blue gear in the middle. It is the only one connected to the wheels. Everything else in the box exists to decide how fast it turns.', 'It is fixed to a sleeve that runs back to the brake drum, and from there to the driveshaft.'),
  low: P('Low drum and band', 'The red drum has a 21-tooth gear on its nose. Push the left pedal to the floor and a strap squeezes the drum until it stops. That is low gear.', 'Held: 1 − 21/33 = 0.364 turns out for each turn in, which is 2.75:1.'),
  rev: P('Reverse drum and band', 'The purple drum has a 30-tooth gear. Press the middle pedal and the strap stops it. Because 30 is more than 24, the output is pushed backward.', 'Held: 1 − 30/24 = −0.25 turns out for each turn in, which is 4:1 backward.'),
  brk: P('Brake drum and band', 'This drum is fixed to the output. The right pedal squeezes it, which slows the driveshaft and so the back wheels. It was the main brake on the car.', 'It works through the driveshaft and rear axle, so if either one breaks, the pedal does nothing.'),
  clutch: P('High-gear clutch', 'A stack of thin plates, half fixed to the engine shaft and half to the brake drum. With the left pedal up, a big spring squeezes them together and the whole box turns as one lump.', 'Nothing rolls in high gear, so the gears make no noise and waste no power.'),
  shaft: P('Transmission shaft', 'A steel shaft bolted to the engine, running straight through the middle of all three drums. It turns at engine speed all the time and drives the clutch plates.', 'The drums ride on it as nested hollow sleeves, one inside the next.'),
  output: P('Out to the wheels', 'The back of the brake drum. The driveshaft plugs in here.', 'From here a 3.64:1 gear in the rear axle slows it once more before the wheels.'),
  magneto: P('Magnets and coils', 'Sixteen magnets on the flywheel sweep past sixteen coils of wire and make electricity for the spark. No battery needed.', 'It makes low-voltage alternating current. The four wooden coil boxes on the dash step it up to jump the plug gap.'),
  aclutch: P('Clutch', 'One friction disc, pinched between the flywheel and a sprung plate. Push the pedal and the disc is let go, so the gearbox is free from the engine.', 'The first Model As, in late 1927 and 1928, had a multiple-disc clutch before the single plate took over.'),
  input: P('Input gear, 16 teeth', 'Turns with the clutch disc and is always turning the bottom shaft. In third gear, the output locks straight onto it.', '16 teeth driving 31 slows the bottom shaft to about half of engine speed.'),
  cluster: P('Cluster gear', 'One piece of steel with four gears cut on it: 31, 24, 18 and 15 teeth. It spins whenever the clutch is up.', 'Also called the countershaft or layshaft.'),
  slide1R: P('Sliding gear for first and reverse', 'Slide this 29-tooth gear forward onto the 18 for first, or back onto the idler for reverse.', 'It rides on splines, so it can move along the shaft but always turns with it.'),
  slide23: P('Sliding gear for second and third', 'Slide this 23-tooth gear back onto the 24 for second. Slide it forward and it locks onto the input gear for third.', 'Third skips the cluster completely: engine speed goes straight out.'),
  idler: P('Reverse idler, 18 teeth', 'An extra gear in between. One more gear in the chain flips the direction.', 'Its own tooth count does not change the ratio, only the direction.'),
  lever: P('Shift lever', 'Moves one of two rails, and each rail carries a brass fork that pushes a sliding gear.', 'Reverse and first are on the left, second and third on the right.'),
  aoutput: P('Output shaft', 'Splined, so the sliding gears can move along it but still turn it. Runs back to the driveshaft.', 'It turns at the same speed as the driveshaft in every gear.'),
  pistons: P('Pistons', 'The burning gas pushes them down. The outer two rise together while the inner two fall.', 'Cast iron, moving 4 in (Model T) or 4¼ in (Model A) from top to bottom.'),
  rods: P('Connecting rods', 'They turn the up-and-down of the pistons into the round-and-round of the crank.', 'Oil is splashed onto them as they dip into the pan.'),
  crank: P('Crankshaft', 'Bent so that each piston pushes it round in turn. The flywheel bolts to the back end.', 'Three main bearings. Two crankpins are up while two are down.'),
  valves: P('Side valves', 'They stand next to the cylinder and pop up to let gas in or out. The gas has to go around a corner, which is why old flatheads make modest power.', 'Copper-colored ones are exhaust, steel ones are intake.'),
  cam: P('Camshaft and timing gears', 'Egg-shaped bumps lift the valves. The gear has twice as many teeth as the one on the crank, so it turns at half speed.', 'Each valve opens once every two turns of the crank.'),
  plug: P('Spark plugs', 'A spark lights the squeezed fuel just before the piston turns around. The driver sets how early with a lever by the steering wheel.', 'Early spark at speed, late spark for starting. Cranking a Model T by hand with an early spark could kick back and break your arm.'),
  coils: P('Coil boxes', 'Four buzzing coils in a wooden box on the dash, one for each cylinder.', 'The timer at the front of the camshaft picks which coil fires.'),
  distributor: P('Distributor', 'A spinning arm sends one spark at a time to the right cylinder. It replaced the four buzzing coils of the Model T.', 'Driven at half engine speed off the camshaft.'),
  timer: P('Timer', 'A small roller going round inside a ring with four contacts. It tells each coil when to fire.', 'Turning the ring with the spark lever makes the spark earlier or later.'),
  carb: P('Carburetor', 'Mixes gasoline into the air on its way in. The throttle lever opens a flap here.', 'Fuel runs down to it by gravity. There is no fuel pump.'),
  exhaust: P('Exhaust', 'Takes the burned gas away.', 'The Model T could also be bought with a cutout that skipped the muffler.'),
  fan: P('Fan', 'Pulls air through the radiator when the car is slow or stopped.', 'Belt driven from the front of the crank.'),
  radiator: P('Radiator', 'Hot water comes in at the top, cools as it falls, and goes back in at the bottom.', 'Nearly all Model Ts had no water pump: hot water rises on its own (thermosiphon). The Model A added a pump.'),
  engine: P('Engine', 'Four cylinders, side valves, front of the car. Open the Engine tab to see inside.', ''),
  gearbox: P('Gearbox', 'Right behind the engine. Open the gears tab to see inside.', ''),
  driveshaft: P('Driveshaft', 'Carries the turning back to the rear axle, inside a fixed tube that also pushes the car along.', 'Called a torque tube. One universal joint at the front end.'),
  rearaxle: P('Rear axle', 'A small gear turns a big one, slowing things down once more and turning the corner out to the wheels.', 'Model T: 11 and 40 teeth, 3.64:1. Model A: 9 and 34 teeth, 3.78:1.'),
  tank: P('Gas tank', 'Model T: under the front seat. Model A: up in front of the windshield, with the gauge right on it. Both feed by gravity.', 'In a Model T with little gas, a steep climb puts the tank lower than the engine, and it starves. Backing up the hill fixes it, and reverse is also the strongest gear.'),
  springs: P('Springs', 'Just one spring at each end, mounted across the car.', 'Transverse semi-elliptic leaf springs. It lets the axles twist a lot on rough roads.'),
  brakes: P('Wheel brakes', 'Model T: only on the back wheels, and only for the hand lever. Model A: all four wheels, worked by the pedal.', 'Mechanical rods, no fluid.'),
  pedals: P('Pedals', 'Model T: gears, reverse, brake. There is no gas pedal. Model A: clutch, brake, gas, as we know them today.', 'Watch them move when you drive.'),
  frame: P('Frame', 'Two steel rails with a few cross pieces. Everything bolts to it.', '')
};
// label id → which modelled parts it covers
export const TAGS = { triple: ['triL', 'triD', 'triR', 'triple'], driven: ['driven'], low: ['lowdrum', 'lowband', 'lowgear'], rev: ['revdrum', 'revband', 'revgear'], brk: ['brakeband', 'brakedrum'], magneto: ['coilring', 'magneto'], aclutch: ['clutch'], aoutput: ['output'], cam: ['cam', 'timing'], carb: ['carb', 'intake'], radiator: ['radiator', 'hoses'], lever: ['lever', 'fork'], fan: ['fan', 'pump'] };
export const LISTS = {
  Tgears: ['triple', 'driven', 'low', 'rev', 'brk', 'clutch', 'shaft', 'flywheel', 'magneto', 'output'], Agears: ['aclutch', 'input', 'cluster', 'slide23', 'slide1R', 'idler', 'lever', 'aoutput', 'flywheel'],
  Teng: ['pistons', 'rods', 'crank', 'valves', 'cam', 'plug', 'coils', 'timer', 'carb', 'exhaust', 'fan', 'radiator'], Aeng: ['pistons', 'rods', 'crank', 'valves', 'cam', 'plug', 'distributor', 'carb', 'exhaust', 'fan', 'radiator'],
  Tcar: ['engine', 'gearbox', 'driveshaft', 'rearaxle', 'tank', 'coils', 'radiator', 'springs', 'brakes', 'pedals', 'frame'], Acar: ['engine', 'gearbox', 'driveshaft', 'rearaxle', 'tank', 'radiator', 'springs', 'brakes', 'pedals', 'frame']
};
const G3 = ['triL', 'triD', 'triR', 'triple'], face = [.12, .1, -1], back = [1.15, .42, -.62];
// the lesson: each step sets the pedals, the view and what is shown
export const LESSON = {
  T: [
    { t: 'The flywheel is the gearbox', x: 'Three clusters of gears are pinned to the back of the engine\'s flywheel. When the engine runs, they are carried around like horses on a carousel. That never stops, in any gear.', left: 'neu', dir: back, focus: ['flywheel', ...G3] },
    { t: 'Each cluster is one solid piece', x: 'It has three rings of teeth: 27 (blue), 33 (red) and 24 (purple). They are fixed together, so if one turns on its pin, all three turn. Here is just one of them.', left: 'neu', dir: [1, .3, -.5], focus: G3, hide: 1, solo: 1, ride: 1 },
    { t: 'Three gears in the middle', x: 'Each ring of teeth touches its own gear in the center. The 27 drives the wheels. The 21 belongs to the low drum, the 30 to the reverse drum. Their shafts are hollow and nest inside each other. I pulled them apart so you can see.', left: 'neu', dir: [1.2, .35, -.3], pull: .62 },
    { t: 'Neutral: one forward, one back', x: 'The car is standing still, so the blue gear in the middle is still. The gear on the flywheel rolls around it. In each lap it is carried forward one turn and rolls back exactly one turn: 27 teeth around 27 teeth. The two cancel, so nothing reaches the wheels. Watch the white marks.', left: 'neu', stop: 1, dir: face, focus: ['flywheel', 'driven', 'triD', 'triple', 'tagD'], hide: 1, solo: 1, orb: 1 },
    { t: 'Low: stop the red drum', x: 'Push the left pedal down. A strap stops the red low drum and its 21-tooth gear. Now the 33-tooth gear rolls around a gear with only 21 teeth, so it rolls back just 21 ÷ 33 = 0.64 of a turn. One forward, 0.64 back leaves 0.36. So the blue gear behind creeps forward: 2.75 engine turns for each turn out.', left: 'low', dir: face, focus: ['flywheel', 'lowgear', 'triL', 'triple', 'driven', 'triD', 'tagL'], hide: 1, solo: 1, orb: 1 },
    { t: 'The same thing from outside', x: 'The strap glowing orange is holding the red drum still. That is all the pedal does. Everything else follows from the teeth.', left: 'low', dir: back },
    { t: 'Reverse: stop the purple drum', x: 'The middle pedal stops the purple drum. Now the 24-tooth gear has to roll around a gear with 30 teeth. That takes 30 ÷ 24 = 1.25 turns. One forward, 1.25 back leaves −0.25. The blue gear behind goes backward, four engine turns for each turn out.', left: 'neu', rev: 1, dir: face, focus: ['flywheel', 'revgear', 'triR', 'triple', 'driven', 'triD', 'tagR'], hide: 1, solo: 1, orb: 1 },
    { t: 'High: lock it all together', x: 'Let the left pedal up. No strap holds anything. A spring squeezes the clutch plates, which tie the blue drum straight to the engine shaft. Nothing can roll any more, so the whole box spins as one solid lump. One turn in, one turn out.', left: 'high', roll: 1, dir: back },
    { t: 'The brake is a drum too', x: 'The last drum is fixed to the output. The right pedal straps it, and that slows the driveshaft and the back wheels. So: three pedals, three straps, three drums.', left: 'neu', brk: 1, roll: 1, dir: [1, .35, -1] },
    { t: 'Why it is clever', x: 'The teeth are always meshed, so you can never grind a gear. You choose a gear by choosing which drum to stop. Automatic transmissions still work this way. Now try it on the road.', left: 'neu', dir: back, end: 1 }
  ],
  A: [
    { t: 'Two shafts', x: 'The engine turns the short gold gear on the left. It is always meshed with the biggest gear on the bottom shaft, so the bottom shaft turns whenever the clutch is up. The top shaft goes to the wheels.', gear: 0, dir: [1.1, .4, -.2] },
    { t: 'First gear', x: 'The lever slides the big 29-tooth gear until it meshes with the 18 below. Power goes down, along and back up: 31/16 × 29/18 = 3.12 engine turns for each turn out.', gear: 1, dir: [1.1, .4, -.35] },
    { t: 'Second gear', x: 'The big gear slides out of the way. The other one, with 23 teeth, slides onto the 24. 31/16 × 23/24 = 1.86.', gear: 2, dir: [1.1, .4, -.35] },
    { t: 'Third gear', x: 'The 23 slides forward and locks onto the input gear with side teeth. The bottom shaft still spins but carries nothing. Straight through, one to one.', gear: 3, dir: [1.1, .4, .1] },
    { t: 'Reverse', x: 'The big gear slides back onto a small idler gear, which sits between it and the bottom shaft. One extra gear flips the direction.', gear: -1, dir: [1, .1, -.9] },
    { t: 'Why it grinds and the T does not', x: 'Here the teeth have to be going the same speed before they will slip together. Shift badly and they clash. In the Model T nothing ever slides, so it cannot grind. The price was two forward gears instead of three.', gear: 0, dir: [1.1, .5, -.35], end: 1 }
  ]
};
export const TASKS = {
  T: [['start', 'Start the engine'], ['low', 'Pull away in low'], ['high', 'Get into high above 10 mph'], ['stop', 'Stop without stalling'], ['back', 'Back up 30 feet'], ['hill', 'Climb the hill in low'], ['hillback', 'Climb the hill backward']],
  A: [['start', 'Start the engine'], ['low', 'Pull away in first'], ['second', 'Shift into second'], ['high', 'Get into third above 15 mph'], ['stop', 'Stop without stalling'], ['back', 'Back up 30 feet'], ['hill', 'Climb the hill']]
};
export const KEYS = { T: [['W S', 'throttle lever, stays where you leave it'], ['A D', 'steer'], ['1', 'left pedal down: low'], ['2', 'left pedal halfway: neutral'], ['3', 'left pedal up: high'], ['R', 'reverse pedal, hold'], ['Space', 'brake pedal, hold'], ['E', 'start or stop the engine'], ['C', 'camera'], ['X', 'see through the car'], ['H', 'horn']], A: [['W', 'gas'], ['Space', 'brake'], ['A D', 'steer'], ['1 2 3', 'gears'], ['R', 'reverse'], ['N', 'neutral'], ['Shift', 'clutch pedal, hold'], ['E', 'start or stop the engine'], ['C', 'camera'], ['X', 'see through the car'], ['H', 'horn']] };
