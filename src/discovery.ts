import Bonjour from 'bonjour-service';

export interface DiscoveredDevice {
  name: string;
  ip: string;
  port: number;
  model?: string;
  id?: string;
}

export class DeviceDiscovery {
  private bonjour: Bonjour;
  private browser: any;

  constructor() {
    this.bonjour = new Bonjour();
  }

  /**
   * Discover Nanoleaf devices on the local network
   * @param timeout - Discovery timeout in milliseconds (default: 5000)
   * @returns Promise that resolves with array of discovered devices
   */
  async discover(timeout: number = 5000): Promise<DiscoveredDevice[]> {
    return new Promise((resolve) => {
      const devices: DiscoveredDevice[] = [];
      const seenDevices = new Set<string>();

      // Nanoleaf devices advertise themselves via mDNS as _nanoleafapi._tcp or _nanoleafms._tcp
      this.browser = this.bonjour.find(
        { type: 'nanoleafapi' },
        (service: any) => {
          // Avoid duplicates
          const deviceId = `${service.host}:${service.port}`;
          if (seenDevices.has(deviceId)) {
            return;
          }
          seenDevices.add(deviceId);

          // Extract IP address from addresses array
          const ip = service.addresses?.find((addr: string) =>
            // Prefer IPv4 addresses
            /^\d+\.\d+\.\d+\.\d+$/.test(addr)
          ) || service.addresses?.[0] || service.host;

          const device: DiscoveredDevice = {
            name: service.name || 'Unknown Nanoleaf',
            ip: ip,
            port: service.port || 16021,
            model: service.txt?.md || undefined,
            id: service.txt?.id || undefined,
          };

          devices.push(device);
          console.log(`Found device: ${device.name} at ${device.ip}:${device.port}`);
        }
      );

      // Stop discovery after timeout
      setTimeout(() => {
        this.stop();
        resolve(devices);
      }, timeout);
    });
  }

  /**
   * Discover devices and wait for user selection
   * @param timeout - Discovery timeout in milliseconds
   * @returns Promise that resolves with selected device or null
   */
  async discoverAndSelect(timeout: number = 5000): Promise<DiscoveredDevice | null> {
    const devices = await this.discover(timeout);

    if (devices.length === 0) {
      return null;
    }

    if (devices.length === 1) {
      return devices[0];
    }

    // Return first device by default, or let caller handle selection
    return devices[0];
  }

  /**
   * Stop device discovery
   */
  stop(): void {
    if (this.browser) {
      this.browser.stop();
    }
    this.bonjour.destroy();
  }

  /**
   * Manually find device by IP scanning (fallback method)
   * @param ipRange - IP range to scan (e.g., "192.168.1")
   * @param startRange - Start of IP range (default: 1)
   * @param endRange - End of IP range (default: 254)
   */
  async scanNetwork(
    ipRange: string,
    startRange: number = 1,
    endRange: number = 254
  ): Promise<DiscoveredDevice[]> {
    const axios = require('axios');
    const devices: DiscoveredDevice[] = [];
    const promises: Promise<void>[] = [];

    for (let i = startRange; i <= endRange; i++) {
      const ip = `${ipRange}.${i}`;
      const promise = axios
        .get(`http://${ip}:16021/api/v1/`, { timeout: 1000 })
        .then((response: any) => {
          // If we get a response, it might be a Nanoleaf device
          devices.push({
            name: 'Nanoleaf Device',
            ip: ip,
            port: 16021,
          });
        })
        .catch(() => {
          // Ignore errors (device not found)
        });

      promises.push(promise);
    }

    await Promise.all(promises);
    return devices;
  }
}
