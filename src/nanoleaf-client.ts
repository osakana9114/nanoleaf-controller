import axios, { AxiosInstance } from 'axios';
import { NanoleafConfig, DeviceInfo, ColorUpdate, EffectConfig } from './types';

export class NanoleafClient {
  private config: NanoleafConfig;
  private client: AxiosInstance;
  private baseUrl: string;

  constructor(config: NanoleafConfig) {
    this.config = {
      port: 16021,
      ...config,
    };
    this.baseUrl = `http://${this.config.ip}:${this.config.port}/api/v1`;
    this.client = axios.create({
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Authorize with Nanoleaf device
   * Press and hold power button on device for 5-7 seconds before calling this
   */
  async authorize(): Promise<string> {
    try {
      const response = await this.client.post(`${this.baseUrl}/new`);
      this.config.authToken = response.data.auth_token;
      return response.data.auth_token;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Authorization failed: ${error.response?.data?.message || error.message}`
        );
      }
      throw error;
    }
  }

  /**
   * Set auth token manually (if already obtained)
   */
  setAuthToken(token: string): void {
    this.config.authToken = token;
  }

  /**
   * Get auth token
   */
  getAuthToken(): string | undefined {
    return this.config.authToken;
  }

  /**
   * Get device info and current state
   */
  async getInfo(): Promise<DeviceInfo> {
    this.ensureAuthorized();
    const response = await this.client.get(
      `${this.baseUrl}/${this.config.authToken}`
    );
    return response.data;
  }

  /**
   * Turn device on/off
   */
  async setPower(on: boolean): Promise<void> {
    this.ensureAuthorized();
    await this.client.put(
      `${this.baseUrl}/${this.config.authToken}/state`,
      { on: { value: on } }
    );
  }

  /**
   * Set brightness (0-100)
   */
  async setBrightness(value: number, duration: number = 0): Promise<void> {
    this.ensureAuthorized();
    const brightness = Math.max(0, Math.min(100, value));
    await this.client.put(
      `${this.baseUrl}/${this.config.authToken}/state`,
      {
        brightness: { value: brightness, duration },
      }
    );
  }

  /**
   * Set hue (0-360)
   */
  async setHue(value: number): Promise<void> {
    this.ensureAuthorized();
    const hue = Math.max(0, Math.min(360, value));
    await this.client.put(
      `${this.baseUrl}/${this.config.authToken}/state`,
      { hue: { value: hue } }
    );
  }

  /**
   * Set saturation (0-100)
   */
  async setSaturation(value: number): Promise<void> {
    this.ensureAuthorized();
    const sat = Math.max(0, Math.min(100, value));
    await this.client.put(
      `${this.baseUrl}/${this.config.authToken}/state`,
      { sat: { value: sat } }
    );
  }

  /**
   * Set color temperature (1200-6500K)
   */
  async setColorTemperature(value: number): Promise<void> {
    this.ensureAuthorized();
    const ct = Math.max(1200, Math.min(6500, value));
    await this.client.put(
      `${this.baseUrl}/${this.config.authToken}/state`,
      { ct: { value: ct } }
    );
  }

  /**
   * Set multiple color properties at once
   */
  async setColor(color: ColorUpdate, duration: number = 0): Promise<void> {
    this.ensureAuthorized();
    const update: any = {};

    if (color.hue !== undefined) {
      update.hue = { value: Math.max(0, Math.min(360, color.hue)) };
    }
    if (color.sat !== undefined) {
      update.sat = { value: Math.max(0, Math.min(100, color.sat)) };
    }
    if (color.brightness !== undefined) {
      update.brightness = {
        value: Math.max(0, Math.min(100, color.brightness)),
        duration,
      };
    }
    if (color.ct !== undefined) {
      update.ct = { value: Math.max(1200, Math.min(6500, color.ct)) };
    }

    await this.client.put(
      `${this.baseUrl}/${this.config.authToken}/state`,
      update
    );
  }

  /**
   * Get list of available effects
   */
  async getEffects(): Promise<string[]> {
    this.ensureAuthorized();
    const response = await this.client.get(
      `${this.baseUrl}/${this.config.authToken}/effects/effectsList`
    );
    return response.data;
  }

  /**
   * Get current effect
   */
  async getCurrentEffect(): Promise<string> {
    this.ensureAuthorized();
    const response = await this.client.get(
      `${this.baseUrl}/${this.config.authToken}/effects/select`
    );
    return response.data;
  }

  /**
   * Set effect by name
   */
  async setEffect(effectName: string): Promise<void> {
    this.ensureAuthorized();
    await this.client.put(
      `${this.baseUrl}/${this.config.authToken}/effects`,
      { select: effectName }
    );
  }

  /**
   * Create custom effect
   */
  async setCustomEffect(effect: EffectConfig): Promise<void> {
    this.ensureAuthorized();
    await this.client.put(
      `${this.baseUrl}/${this.config.authToken}/effects`,
      { write: effect }
    );
  }

  /**
   * Identify device (flash panels)
   */
  async identify(): Promise<void> {
    this.ensureAuthorized();
    await this.client.put(
      `${this.baseUrl}/${this.config.authToken}/identify`,
      {}
    );
  }

  private ensureAuthorized(): void {
    if (!this.config.authToken) {
      throw new Error(
        'Not authorized. Call authorize() first or set auth token with setAuthToken()'
      );
    }
  }
}
