import { DeviceDiscovery } from '../src/discovery';
import { NanoleafClient } from '../src/nanoleaf-client';
import { loadConfig } from '../src/utils/config';
import chalk from 'chalk';

async function main() {
  console.log(chalk.blue.bold('\n🔍 Nanoleaf デバイス検索と制御のデモ\n'));

  // 設定ファイルから認証トークンを読み込む
  const config = loadConfig();
  if (!config) {
    console.log(chalk.yellow('⚠️  設定ファイルが見つかりません'));
    console.log(chalk.gray('npm run setup を実行してセットアップしてください\n'));
    return;
  }

  // デバイス検索
  const discovery = new DeviceDiscovery();
  console.log(chalk.gray('デバイスを検索中...\n'));

  const devices = await discovery.discover(8000);

  if (devices.length === 0) {
    console.log(chalk.red('✗ デバイスが見つかりませんでした'));
    console.log(chalk.yellow('\nヒント: npm run setup を実行してセットアップしてください'));
    return;
  }

  console.log(chalk.green(`✓ ${devices.length}台のデバイスが見つかりました\n`));

  // 最初のデバイスを使用
  const device = devices[0];
  console.log(chalk.cyan(`接続先: ${device.name} (${device.ip})\n`));

  // クライアント作成
  const client = new NanoleafClient({
    ip: device.ip,
    port: device.port,
    authToken: config.authToken,
  });

  try {
    // デバイス情報取得
    const info = await client.getInfo();
    console.log(chalk.green('✓ 接続成功\n'));
    console.log(chalk.gray(`デバイス名: ${info.name}`));
    console.log(chalk.gray(`モデル: ${info.model}`));
    console.log(chalk.gray(`パネル数: ${info.panelLayout.layout.numPanels}\n`));

    // 制御デモ
    console.log(chalk.blue('制御デモを開始します...\n'));

    // 電源オン
    console.log(chalk.gray('電源をオン...'));
    await client.setPower(true);
    await sleep(1000);

    // 虹色のグラデーション
    const colors = [
      { hue: 0, sat: 100, brightness: 80 },   // 赤
      { hue: 60, sat: 100, brightness: 80 },  // 黄色
      { hue: 120, sat: 100, brightness: 80 }, // 緑
      { hue: 180, sat: 100, brightness: 80 }, // シアン
      { hue: 240, sat: 100, brightness: 80 }, // 青
      { hue: 300, sat: 100, brightness: 80 }, // マゼンタ
    ];

    for (const color of colors) {
      console.log(chalk.gray(`色相: ${color.hue}°`));
      await client.setColor(color, 1);
      await sleep(2000);
    }

    // 明るさの変化
    console.log(chalk.gray('\n明るさを変化させます...'));
    for (let brightness = 100; brightness >= 20; brightness -= 20) {
      await client.setBrightness(brightness, 1);
      await sleep(1500);
    }
    await client.setBrightness(80, 1);

    // エフェクト
    const effects = await client.getEffects();
    if (effects.length > 0) {
      console.log(chalk.gray(`\nエフェクト: ${effects[0]}`));
      await client.setEffect(effects[0]);
      await sleep(3000);
    }

    console.log(chalk.green('\n✓ デモ完了!\n'));

  } catch (error: any) {
    console.error(chalk.red('\n✗ エラー:'), error.message);
    console.log(chalk.yellow('\nnpm run setup を実行してセットアップしてください\n'));
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

main();
