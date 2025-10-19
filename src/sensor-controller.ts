import { NanoleafClient } from './nanoleaf-client';
import { SensorInput, SensorHandler } from './types';

export class SensorController {
  private client: NanoleafClient;
  private handlers: Map<string, SensorHandler[]>;
  private isRunning: boolean;

  constructor(client: NanoleafClient) {
    this.client = client;
    this.handlers = new Map();
    this.isRunning = false;
  }

  /**
   * Register a handler for a specific sensor type
   */
  on(sensorType: string, handler: SensorHandler): void {
    if (!this.handlers.has(sensorType)) {
      this.handlers.set(sensorType, []);
    }
    this.handlers.get(sensorType)!.push(handler);
  }

  /**
   * Remove a handler for a specific sensor type
   */
  off(sensorType: string, handler: SensorHandler): void {
    const handlers = this.handlers.get(sensorType);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index !== -1) {
        handlers.splice(index, 1);
      }
    }
  }

  /**
   * Process sensor input and trigger handlers
   */
  async processSensorInput(input: SensorInput): Promise<void> {
    const handlers = this.handlers.get(input.type);
    if (handlers) {
      for (const handler of handlers) {
        try {
          await handler(input);
        } catch (error) {
          console.error(
            `Error in handler for sensor type ${input.type}:`,
            error
          );
        }
      }
    }
  }

  /**
   * Get the Nanoleaf client for direct access
   */
  getClient(): NanoleafClient {
    return this.client;
  }

  /**
   * Create a brightness mapper (maps input value to brightness)
   */
  createBrightnessMapper(
    minInput: number,
    maxInput: number,
    minBrightness: number = 0,
    maxBrightness: number = 100
  ): SensorHandler {
    return async (input: SensorInput) => {
      if (typeof input.value !== 'number') return;

      const normalized = Math.max(
        0,
        Math.min(
          1,
          (input.value - minInput) / (maxInput - minInput)
        )
      );
      const brightness =
        minBrightness + normalized * (maxBrightness - minBrightness);

      await this.client.setBrightness(Math.round(brightness));
    };
  }

  /**
   * Create a color mapper (maps input value to hue)
   */
  createColorMapper(
    minInput: number,
    maxInput: number,
    minHue: number = 0,
    maxHue: number = 360
  ): SensorHandler {
    return async (input: SensorInput) => {
      if (typeof input.value !== 'number') return;

      const normalized = Math.max(
        0,
        Math.min(
          1,
          (input.value - minInput) / (maxInput - minInput)
        )
      );
      const hue = minHue + normalized * (maxHue - minHue);

      await this.client.setHue(Math.round(hue));
    };
  }

  /**
   * Create a temperature mapper (maps input to color temperature)
   */
  createTemperatureMapper(
    minInput: number,
    maxInput: number,
    minTemp: number = 1200,
    maxTemp: number = 6500
  ): SensorHandler {
    return async (input: SensorInput) => {
      if (typeof input.value !== 'number') return;

      const normalized = Math.max(
        0,
        Math.min(
          1,
          (input.value - minInput) / (maxInput - minInput)
        )
      );
      const temp = minTemp + normalized * (maxTemp - minTemp);

      await this.client.setColorTemperature(Math.round(temp));
    };
  }

  /**
   * Create a threshold trigger (turns on/off based on threshold)
   */
  createThresholdTrigger(
    threshold: number,
    aboveAction: () => Promise<void>,
    belowAction: () => Promise<void>
  ): SensorHandler {
    return async (input: SensorInput) => {
      if (typeof input.value !== 'number') return;

      if (input.value >= threshold) {
        await aboveAction();
      } else {
        await belowAction();
      }
    };
  }

  /**
   * Create an effect switcher (changes effect based on value ranges)
   */
  createEffectSwitcher(
    ranges: Array<{ min: number; max: number; effect: string }>
  ): SensorHandler {
    return async (input: SensorInput) => {
      if (typeof input.value !== 'number') return;

      for (const range of ranges) {
        if (input.value >= range.min && input.value <= range.max) {
          await this.client.setEffect(range.effect);
          break;
        }
      }
    };
  }
}
