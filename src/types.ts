export interface NanoleafConfig {
  ip: string;
  port?: number;
  authToken?: string;
}

export interface DeviceInfo {
  name: string;
  serialNo: string;
  manufacturer: string;
  firmwareVersion: string;
  model: string;
  state: {
    on: {
      value: boolean;
    };
    brightness: {
      value: number;
      max: number;
      min: number;
    };
    hue: {
      value: number;
      max: number;
      min: number;
    };
    sat: {
      value: number;
      max: number;
      min: number;
    };
    ct: {
      value: number;
      max: number;
      min: number;
    };
    colorMode: string;
  };
  effects: {
    select: string;
    effectsList: string[];
  };
  panelLayout: {
    layout: {
      numPanels: number;
      sideLength: number;
      positionData: Array<{
        panelId: number;
        x: number;
        y: number;
        o: number;
        shapeType: number;
      }>;
    };
    globalOrientation: {
      value: number;
      max: number;
      min: number;
    };
  };
}

export interface ColorUpdate {
  hue?: number;
  sat?: number;
  brightness?: number;
  ct?: number;
}

export interface EffectConfig {
  command: string;
  animType?: string;
  animData?: string;
  loop?: boolean;
  palette?: Array<{
    hue: number;
    saturation: number;
    brightness: number;
  }>;
}

export interface SensorInput {
  type: string;
  value: number | boolean | string;
  timestamp: number;
}

export type SensorHandler = (input: SensorInput) => Promise<void> | void;
