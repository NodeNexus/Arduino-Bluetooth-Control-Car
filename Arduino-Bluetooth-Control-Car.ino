/*
 * Arduino Bluetooth car
 * HC-05 on the hardware serial port, L293D motor shield, four motors.
 *
 * F B L R drive, S stops, 0-9 and q set the speed. The car stops by itself when
 * commands stop arriving, so losing the Bluetooth link never sends it into a wall.
 */
#include <AFMotor.h>

const unsigned long FAILSAFE_MS = 2000;  // 0 keeps driving until the next command

AF_DCMotor frontLeft(1), frontRight(2), rearLeft(3), rearRight(4);
byte speedNow = 200;
unsigned long lastCommand = 0;
bool moving = false;

void runMotor(AF_DCMotor &motor, int direction) {
  motor.setSpeed(speedNow);
  motor.run(direction > 0 ? FORWARD : direction < 0 ? BACKWARD : RELEASE);
}

// Each side is 1 (forward), -1 (backward) or 0 (stop).
void drive(int left, int right) {
  runMotor(frontLeft, left);
  runMotor(rearLeft, left);
  runMotor(frontRight, right);
  runMotor(rearRight, right);
  moving = left != 0 || right != 0;
}

bool handleCommand(char command) {
  switch (command) {
    case 'F': case 'f': drive(1, 1); return true;
    case 'B': case 'b': drive(-1, -1); return true;
    case 'L': case 'l': drive(-1, 1); return true;
    case 'R': case 'r': drive(1, -1); return true;
    case 'S': case 's': drive(0, 0); return true;
    case 'q': speedNow = 255; return true;
  }
  if (command >= '0' && command <= '9') {
    speedNow = map(command - '0', 0, 9, 80, 240);  // most motors stall below about 80
    return true;
  }
  return false;  // terminal apps add line endings, which must not stop the car
}

void setup() {
  Serial.begin(9600);
  drive(0, 0);
  Serial.println(F("Ready. F B L R drive, S stops, 0-9 set speed."));
}

void loop() {
  while (Serial.available()) {
    if (handleCommand(Serial.read())) lastCommand = millis();
  }
  if (moving && FAILSAFE_MS && millis() - lastCommand > FAILSAFE_MS) {
    drive(0, 0);
    Serial.println(F("No command received. Stopped."));
  }
}
