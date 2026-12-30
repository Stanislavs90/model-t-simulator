# Model T and Model A simulator

Drive a Ford Model T and a Model A in 3D, and see the gears work while you do it. Built with [three.js](https://threejs.org), in the style of [How Machines Move](https://how-machines-move.stanislavlabs.com).

**Live:** https://model-t-simulator.stanislavlabs.com

## What's inside

- **Planetary gears:** the Model T's transmission with its real tooth counts, a 10-step lesson, live speeds for every drum, a pull-apart view and a "what if" slider for the low drum's teeth
- **Sliding gearbox:** the Model A's three-speed, with gears that really slide into mesh, and a short lesson
- **Drive:** both cars on a dirt road with a 15% hill, a window showing the live gears, and a road test to complete
- **Engine and whole car:** the flathead fours and a see-through view of each car

## How the Model T gears work

Three clusters of gears (27, 33 and 24 teeth) ride around on the flywheel. You pick a gear by stopping a drum.

| Gear | What is held | Output for each engine turn | Ratio |
|---|---|---|---|
| Low | 21-tooth drum | 1 − 21/33 = 0.364 | 2.75:1 |
| Reverse | 30-tooth drum | 1 − 30/24 = −0.25 | 4:1 backward |
| High | nothing, the clutch locks it | 1 | 1:1 |

## Driving keys

| Key | Model T | Model A |
|---|---|---|
| W / S | Throttle lever up / down | Gas / brake |
| A / D | Steer | Steer |
| 1, 2, 3 | Low, neutral, high (left pedal) | First, second, third |
| R | Reverse pedal, hold | Reverse |
| N | | Neutral |
| Shift | | Clutch, hold |
| Space | Brake | Brake |
| E | Start or stop the engine | Start or stop the engine |
| C, X, H | Camera, see through, horn | Camera, see through, horn |

Phones and tablets get on-screen buttons. "Drive for me" works the pedals so you can just steer.

## Run it locally

There is no build step. Serve the folder and open it in a browser:

```
python3 -m http.server 8000
```

## How it works

| Path | What it holds |
|---|---|
| `js/physics.js` | Engine, bands, clutch and brakes solved as things that grip, so stalls and slipping come out on their own |
| `js/tgear.js`, `js/agear.js` | The two gearboxes |
| `js/engine.js`, `js/cars.js` | The engines and the cars |
| `js/world.js` | The road |
| `js/text.js` | The lessons and part descriptions |
| `js/main.js` | App logic |

All models are generated in code and all sounds are synthesized. three.js 0.180 loads from jsDelivr. Facts were checked where possible, but small details may be wrong. Not affiliated with Ford Motor Company.
