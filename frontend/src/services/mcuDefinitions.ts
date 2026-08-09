export interface MCUPinSpec {
  pinNumber: number;
  pinName: string;
  isGpioCapable: boolean;
  pinType: 'gpio' | 'power' | 'ground' | 'system' | 'reset' | 'oscillator';
  alternateFunctions: Record<string, string>;
  gpioNumber?: number;
  inputOnly?: boolean;
  flashReserved?: boolean;
  bootStrapping?: boolean;
  adcCapable?: boolean;
  touchCapable?: boolean;
  uartCapable?: boolean;
  spiCapable?: boolean;
  i2cCapable?: boolean;
}

export interface MCUSpecification {
  mcuId: string;
  name: string;
  family: 'STM32F4' | 'ESP32' | 'STM32G4';
  package: string;
  routingModel: 'alternate_function' | 'gpio_matrix';
  totalPhysicalPins: number;
  gpioPinCount: number;
  core: string;
  flashKb: number;
  sramKb: number;
  pins: MCUPinSpec[];
}

export const ESP32_WROOM32_DEFINITION: MCUSpecification = {
  mcuId: 'ESP32-WROOM-32',
  name: 'ESP32-WROOM-32',
  family: 'ESP32',
  package: 'ESP32-WROOM-32 Module',
  routingModel: 'gpio_matrix',
  totalPhysicalPins: 38,
  gpioPinCount: 34,
  core: 'Dual-core Xtensa LX6 @ 240MHz',
  flashKb: 4096,
  sramKb: 520,
  pins: [
    { pinNumber: 1, pinName: 'GND', isGpioCapable: false, pinType: 'ground', alternateFunctions: {} },
    { pinNumber: 2, pinName: '3V3', isGpioCapable: false, pinType: 'power', alternateFunctions: {} },
    { pinNumber: 3, pinName: 'EN', isGpioCapable: false, pinType: 'reset', alternateFunctions: {} },
    { pinNumber: 4, pinName: 'SENSOR_VP', isGpioCapable: true, pinType: 'gpio', gpioNumber: 36, inputOnly: true, adcCapable: true, alternateFunctions: {} },
    { pinNumber: 5, pinName: 'SENSOR_VN', isGpioCapable: true, pinType: 'gpio', gpioNumber: 39, inputOnly: true, adcCapable: true, alternateFunctions: {} },
    { pinNumber: 6, pinName: 'GPIO34', isGpioCapable: true, pinType: 'gpio', gpioNumber: 34, inputOnly: true, adcCapable: true, alternateFunctions: {} },
    { pinNumber: 7, pinName: 'GPIO35', isGpioCapable: true, pinType: 'gpio', gpioNumber: 35, inputOnly: true, adcCapable: true, alternateFunctions: {} },
    { pinNumber: 8, pinName: 'GPIO32', isGpioCapable: true, pinType: 'gpio', gpioNumber: 32, adcCapable: true, touchCapable: true, alternateFunctions: {} },
    { pinNumber: 9, pinName: 'GPIO33', isGpioCapable: true, pinType: 'gpio', gpioNumber: 33, adcCapable: true, touchCapable: true, alternateFunctions: {} },
    { pinNumber: 10, pinName: 'GPIO25', isGpioCapable: true, pinType: 'gpio', gpioNumber: 25, adcCapable: true, alternateFunctions: {} },
    { pinNumber: 11, pinName: 'GPIO26', isGpioCapable: true, pinType: 'gpio', gpioNumber: 26, adcCapable: true, alternateFunctions: {} },
    { pinNumber: 12, pinName: 'GPIO27', isGpioCapable: true, pinType: 'gpio', gpioNumber: 27, adcCapable: true, touchCapable: true, alternateFunctions: {} },
    { pinNumber: 13, pinName: 'GPIO14', isGpioCapable: true, pinType: 'gpio', gpioNumber: 14, spiCapable: true, touchCapable: true, alternateFunctions: {} },
    { pinNumber: 14, pinName: 'GPIO12', isGpioCapable: true, pinType: 'gpio', gpioNumber: 12, bootStrapping: true, spiCapable: true, touchCapable: true, alternateFunctions: {} },
    { pinNumber: 15, pinName: 'GND', isGpioCapable: false, pinType: 'ground', alternateFunctions: {} },
    { pinNumber: 16, pinName: 'GPIO13', isGpioCapable: true, pinType: 'gpio', gpioNumber: 13, spiCapable: true, touchCapable: true, alternateFunctions: {} },
    { pinNumber: 17, pinName: 'GPIO9', isGpioCapable: true, pinType: 'gpio', gpioNumber: 9, flashReserved: true, alternateFunctions: {} },
    { pinNumber: 18, pinName: 'GPIO10', isGpioCapable: true, pinType: 'gpio', gpioNumber: 10, flashReserved: true, alternateFunctions: {} },
    { pinNumber: 19, pinName: 'GPIO11', isGpioCapable: true, pinType: 'gpio', gpioNumber: 11, flashReserved: true, alternateFunctions: {} },
    { pinNumber: 20, pinName: 'GPIO6', isGpioCapable: true, pinType: 'gpio', gpioNumber: 6, flashReserved: true, alternateFunctions: {} },
    { pinNumber: 21, pinName: 'GPIO7', isGpioCapable: true, pinType: 'gpio', gpioNumber: 7, flashReserved: true, alternateFunctions: {} },
    { pinNumber: 22, pinName: 'GPIO8', isGpioCapable: true, pinType: 'gpio', gpioNumber: 8, flashReserved: true, alternateFunctions: {} },
    { pinNumber: 23, pinName: 'GPIO15', isGpioCapable: true, pinType: 'gpio', gpioNumber: 15, bootStrapping: true, spiCapable: true, alternateFunctions: {} },
    { pinNumber: 24, pinName: 'GPIO2', isGpioCapable: true, pinType: 'gpio', gpioNumber: 2, bootStrapping: true, touchCapable: true, alternateFunctions: {} },
    { pinNumber: 25, pinName: 'GPIO0', isGpioCapable: true, pinType: 'gpio', gpioNumber: 0, bootStrapping: true, touchCapable: true, alternateFunctions: {} },
    { pinNumber: 26, pinName: 'GPIO4', isGpioCapable: true, pinType: 'gpio', gpioNumber: 4, touchCapable: true, alternateFunctions: {} },
    { pinNumber: 27, pinName: 'GPIO16', isGpioCapable: true, pinType: 'gpio', gpioNumber: 16, uartCapable: true, alternateFunctions: {} },
    { pinNumber: 28, pinName: 'GPIO17', isGpioCapable: true, pinType: 'gpio', gpioNumber: 17, uartCapable: true, alternateFunctions: {} },
    { pinNumber: 29, pinName: 'GPIO5', isGpioCapable: true, pinType: 'gpio', gpioNumber: 5, bootStrapping: true, spiCapable: true, alternateFunctions: {} },
    { pinNumber: 30, pinName: 'GPIO18', isGpioCapable: true, pinType: 'gpio', gpioNumber: 18, spiCapable: true, alternateFunctions: {} },
    { pinNumber: 31, pinName: 'GPIO19', isGpioCapable: true, pinType: 'gpio', gpioNumber: 19, spiCapable: true, alternateFunctions: {} },
    { pinNumber: 32, pinName: 'GND', isGpioCapable: false, pinType: 'ground', alternateFunctions: {} },
    { pinNumber: 33, pinName: 'GPIO21', isGpioCapable: true, pinType: 'gpio', gpioNumber: 21, i2cCapable: true, alternateFunctions: {} },
    { pinNumber: 34, pinName: 'GPIO3', isGpioCapable: true, pinType: 'gpio', gpioNumber: 3, uartCapable: true, alternateFunctions: {} },
    { pinNumber: 35, pinName: 'GPIO1', isGpioCapable: true, pinType: 'gpio', gpioNumber: 1, uartCapable: true, alternateFunctions: {} },
    { pinNumber: 36, pinName: 'GPIO22', isGpioCapable: true, pinType: 'gpio', gpioNumber: 22, i2cCapable: true, alternateFunctions: {} },
    { pinNumber: 37, pinName: 'GPIO23', isGpioCapable: true, pinType: 'gpio', gpioNumber: 23, spiCapable: true, alternateFunctions: {} },
    { pinNumber: 38, pinName: 'GND', isGpioCapable: false, pinType: 'ground', alternateFunctions: {} }
  ]
};
