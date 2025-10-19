# Nanoleaf Controller

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-%3E%3D16.0.0-green.svg)](https://nodejs.org/)

Nanoleaf Elementsをコントロールし、センサー入力に応じて照明を制御するTypeScriptライブラリです。

## 特徴

- **自動デバイス検出** - mDNSによるネットワークスキャン
- **対話型セットアップ** - 簡単なCLIウィザード
- **完全なAPI対応** - Nanoleaf Open APIの完全なTypeScriptラッパー
- **センサー連動** - 温度、明るさ、音量などのセンサー入力に応じた自動制御
- **柔軟な制御** - 明るさ、色、エフェクトの簡単な操作
- **拡張性** - カスタムセンサーハンドラーの作成が可能

## インストール

```bash
npm install
```

## クイックスタート

### 自動セットアップ（推奨）

最も簡単な方法は、対話型セットアップウィザードを使うことです:

```bash
npm run setup
```

このコマンドは以下を自動的に行います:
1. ネットワーク上のNanoleafデバイスを検索
2. デバイスとの認証
3. 設定ファイル（`.nanoleaf-config.json`）を作成

セットアップ完了後、すぐにサンプルコードを実行できます:

```bash
npm run example
```

### 手動セットアップ

#### 1. デバイスを検索

```bash
npm run discover
```

このコマンドでネットワーク上のNanoleafデバイスを検索し、IPアドレスを確認できます。

#### 2. プログラムから検索

```typescript
import { DeviceDiscovery } from './src';

const discovery = new DeviceDiscovery();
const devices = await discovery.discover(8000); // 8秒間検索

devices.forEach(device => {
  console.log(`${device.name}: ${device.ip}:${device.port}`);
});
```

#### 3. 認証トークンの取得

```typescript
import { NanoleafClient } from './src';

const client = new NanoleafClient({
  ip: '192.168.1.100', // デバイスのIPアドレス
});

// デバイスの電源ボタンを5-7秒間押し続けてから実行
const authToken = await client.authorize();
console.log('Auth token:', authToken);
```

#### 4. 設定ファイルに保存

認証トークンは `.nanoleaf-config.json` に保存されます:

```json
{
  "ip": "192.168.1.100",
  "port": 16021,
  "authToken": "your-auth-token-here",
  "name": "Nanoleaf Elements"
}
```

## 基本的な使い方

### デバイスの基本制御

```typescript
import { NanoleafClient } from './src';

const client = new NanoleafClient({
  ip: '192.168.1.100',
  authToken: 'your-auth-token',
});

// 電源オン/オフ
await client.setPower(true);

// 明るさ設定 (0-100)
await client.setBrightness(80);

// 色設定 (HSB)
await client.setColor({
  hue: 120,        // 0-360
  sat: 100,        // 0-100
  brightness: 80,  // 0-100
});

// エフェクト設定
const effects = await client.getEffects();
await client.setEffect(effects[0]);
```

### センサー入力による自動制御

```typescript
import { NanoleafClient, SensorController } from './src';

const client = new NanoleafClient({
  ip: '192.168.1.100',
  authToken: 'your-auth-token',
});

const controller = new SensorController(client);

// 温度に応じて色を変更（青→赤）
const tempMapper = controller.createColorMapper(
  20,  // 最小温度(°C) - 寒い
  30,  // 最大温度(°C) - 暑い
  240, // 青（寒色）
  0    // 赤（暖色）
);
controller.on('temperature', tempMapper);

// センサー入力を処理
await controller.processSensorInput({
  type: 'temperature',
  value: 25.5,
  timestamp: Date.now(),
});
```

## 使用例

### 1. 明るさセンサー連動

```typescript
// 周囲の明るさに応じてLEDの明るさを調整
const brightnessMapper = controller.createBrightnessMapper(
  0,    // 最小照度(lux)
  1000, // 最大照度(lux)
  20,   // 最小LED明るさ(%)
  100   // 最大LED明るさ(%)
);
controller.on('light', brightnessMapper);
```

### 2. 動きセンサー連動

```typescript
// 動きを検知したら点灯、しばらく動きがなければ消灯
const motionTrigger = controller.createThresholdTrigger(
  0.5,
  async () => await client.setPower(true),   // 動き検知
  async () => await client.setPower(false)   // 動きなし
);
controller.on('motion', motionTrigger);
```

### 3. 音量レベル連動

```typescript
// 音量レベルに応じて色相を変化
const colorMapper = controller.createColorMapper(
  0,   // 静か
  100, // うるさい
  240, // 青
  0    // 赤
);
controller.on('sound', colorMapper);
```

### 4. CO2濃度で環境状態を表示

```typescript
// CO2濃度に応じてエフェクトを変更
const co2Effects = controller.createEffectSwitcher([
  { min: 0, max: 800, effect: 'Northern Lights' },   // 良好
  { min: 801, max: 1200, effect: 'Meteor Shower' },  // 普通
  { min: 1201, max: 2000, effect: 'Flames' },        // 換気推奨
]);
controller.on('co2', co2Effects);
```

### 5. カスタムハンドラー

```typescript
// 複雑なロジックのカスタム処理
controller.on('custom-sensor', async (input) => {
  const value = input.value as number;

  // 条件に応じた複雑な制御
  if (value > 50) {
    await client.setColor({ hue: 0, sat: 100, brightness: 100 });
  } else {
    await client.setColor({ hue: 120, sat: 100, brightness: 50 });
  }
});
```

## API リファレンス

### NanoleafClient

#### 認証
- `authorize(): Promise<string>` - デバイスと認証
- `setAuthToken(token: string): void` - トークンを設定
- `getAuthToken(): string | undefined` - トークンを取得

#### デバイス情報
- `getInfo(): Promise<DeviceInfo>` - デバイス情報取得
- `identify(): Promise<void>` - デバイスを識別(点滅)

#### 電源・明るさ
- `setPower(on: boolean): Promise<void>` - 電源オン/オフ
- `setBrightness(value: number, duration?: number): Promise<void>` - 明るさ設定(0-100)

#### 色設定
- `setHue(value: number): Promise<void>` - 色相設定(0-360)
- `setSaturation(value: number): Promise<void>` - 彩度設定(0-100)
- `setColorTemperature(value: number): Promise<void>` - 色温度設定(1200-6500K) ※Elements非対応
- `setColor(color: ColorUpdate, duration?: number): Promise<void>` - 複数パラメータ同時設定

#### エフェクト
- `getEffects(): Promise<string[]>` - エフェクト一覧取得
- `getCurrentEffect(): Promise<string>` - 現在のエフェクト取得
- `setEffect(effectName: string): Promise<void>` - エフェクト設定
- `setCustomEffect(effect: EffectConfig): Promise<void>` - カスタムエフェクト設定

### SensorController

#### イベント管理
- `on(sensorType: string, handler: SensorHandler): void` - ハンドラー登録
- `off(sensorType: string, handler: SensorHandler): void` - ハンドラー解除
- `processSensorInput(input: SensorInput): Promise<void>` - センサー入力処理

#### ヘルパーメソッド
- `createBrightnessMapper(minInput, maxInput, minBrightness?, maxBrightness?): SensorHandler` - 明るさマッパー
- `createColorMapper(minInput, maxInput, minHue?, maxHue?): SensorHandler` - 色相マッパー
- `createTemperatureMapper(minInput, maxInput, minTemp?, maxTemp?): SensorHandler` - 色温度マッパー ※Elements非対応
- `createThresholdTrigger(threshold, aboveAction, belowAction): SensorHandler` - 閾値トリガー
- `createEffectSwitcher(ranges): SensorHandler` - エフェクト切替

## 実行例

### デバイス検索
```bash
npm run discover
```

### 自動セットアップ
```bash
npm run setup
```

### サンプルコード実行
```bash
# 基本的な制御
npm run example

# または直接実行
npx ts-node examples/basic-control.ts

# センサー連動の例
npx ts-node examples/sensor-control.ts

# 検出と制御のデモ
npx ts-node examples/discover-and-control.ts
```

## ビルド

```bash
npm run build
```

### DeviceDiscovery

#### デバイス検索
- `discover(timeout?: number): Promise<DiscoveredDevice[]>` - mDNSでデバイス検索
- `discoverAndSelect(timeout?: number): Promise<DiscoveredDevice | null>` - 検索して選択
- `stop(): void` - 検索を停止
- `scanNetwork(ipRange: string, startRange?: number, endRange?: number): Promise<DiscoveredDevice[]>` - IPスキャン（フォールバック）

## コマンド一覧

| コマンド | 説明 |
|---------|------|
| `npm run setup` | 対話型セットアップウィザード（デバイス検索+認証） |
| `npm run discover` | デバイスをネットワークから検索 |
| `npm run example` | 基本制御のサンプルを実行 |
| `npm run build` | TypeScriptをビルド |
| `npm run dev` | 開発モードで実行 |

## トラブルシューティング

### デバイスが見つからない

1. Nanoleafデバイスの電源が入っているか確認
2. 同じWi-Fiネットワークに接続されているか確認
3. ファイアウォールがmDNS（ポート5353）をブロックしていないか確認
4. 手動でIPアドレスを指定して試す

### 認証に失敗する

1. デバイスの電源ボタンを5-7秒間押し続ける（LEDが点滅するまで）
2. ボタンを離した直後に認証コマンドを実行
3. タイムアウトした場合は再度ボタンを押して再試行

### 接続エラー

1. IPアドレスが正しいか確認
2. ポート16021が開いているか確認
3. デバイスがネットワークに接続されているか確認

## 今後の拡張案

- WebSocketによるリアルタイムイベント受信
- より高度なエフェクトアニメーション
- 複数デバイスの同期制御
- センサーデータのロギング・分析
- Web UIダッシュボード

## 参考資料

- [Nanoleaf Open API Documentation](https://forum.nanoleaf.me/docs)

## コントリビューション

バグレポート、機能リクエスト、プルリクエストを歓迎します！
詳細は [CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。

## ライセンス

MIT - 詳細は [LICENSE](LICENSE) をご覧ください。

## 作者

osakana

## 免責事項

このプロジェクトはNanoleaf公式ではありません。Nanoleaf Open APIを使用した非公式のツールです。
