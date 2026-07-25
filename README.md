# Bluetooth car

Drive a four-motor car from any Bluetooth terminal app. If the phone drops out, the car stops.

**[Try it in your browser](https://nodenexus.github.io/Arduino-Bluetooth-Control-Car/)**

[![Bluetooth car, shown in its browser demo](https://nodenexus.github.io/Arduino-Bluetooth-Control-Car/preview.png)](https://nodenexus.github.io/Arduino-Bluetooth-Control-Car/)

## What it does

- Drives forward, back, left and right from single letters.
- Has ten speed steps and full speed.
- Stops two seconds after the last command, so losing the link never leaves it running.
- Ignores the line endings that terminal apps add.

## Parts

- Arduino Uno
- L293D motor shield (Adafruit Motor Shield v1 type)
- HC-05 Bluetooth module
- 1 kΩ and 2 kΩ resistor
- Four DC gear motors, wheels and a chassis
- Battery pack for the motors

## Wiring

| Part | Pin | Board | Note |
|---|---|---|---|
| HC-05 | TXD | D0 | unplug while uploading |
| HC-05 | RXD | D1 | through a 1 kΩ / 2 kΩ divider, the module takes 3.3 V signals |
| Front left motor | both wires | M1 | on the shield |
| Front right motor | both wires | M2 | on the shield |
| Rear left motor | both wires | M3 | on the shield |
| Rear right motor | both wires | M4 | on the shield |

Feed the motors from the shield's power terminal, with its PWR jumper removed, and the Arduino separately.

## Build it

1. Unplug the HC-05 from D0 and D1. The upload uses the same pins.
2. Open `Arduino-Bluetooth-Control-Car.ino` in the Arduino IDE, choose the board **Arduino Uno** and upload.
3. Plug the HC-05 back in, pair your phone with it (the PIN is usually 1234 or 0000) and connect with a Bluetooth serial app.
4. If a wheel turns the wrong way, swap its two wires.

Libraries, from the Arduino Library Manager: Adafruit Motor Shield library 1.0.1.

## Commands

| Send | What happens |
|---|---|
| `F`, `B` | Forward, backward |
| `L`, `R` | Turn on the spot, left or right |
| `S` | Stop |
| `0 to 9` | Speed, slow to fast |
| `q` | Full speed |

## Settings

At the top of `Arduino-Bluetooth-Control-Car.ino`:

| Setting | Default | What it does |
|---|---|---|
| `FAILSAFE_MS` | 2000 | Stop after this long without a command. Set 0 if your app sends a letter only once. |

## Tested

The sketch compiles for the **Arduino Uno** (arduino:avr 1.8.8), and GitHub compiles it again on every push. The code was rewritten in December 2026 and has not run on a real board since. Check the wiring and try it without a load first.

## Good to know

- The HC-05 is classic Bluetooth, so it does not work with an iPhone.

## Licence

[MIT](LICENSE)
