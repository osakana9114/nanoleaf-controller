import { NanoleafClient, SensorController, loadConfig } from '../src';
import chalk from 'chalk';

async function main() {
  // 設定ファイルから読み込み
  const config = loadConfig();

  if (!config) {
    console.log(chalk.yellow('⚠️  設定ファイルが見つかりません'));
    console.log(chalk.gray('\n以下のコマンドでセットアップしてください:'));
    console.log(chalk.cyan('  npm run setup\n'));
    process.exit(1);
  }

  console.log(chalk.blue(`\n🌡️  ${config.name || 'Nanoleaf'} センサー制御デモ\n`));

  // Nanoleafクライアントを初期化
  const client = new NanoleafClient({
    ip: config.ip,
    port: config.port,
    authToken: config.authToken,
  });

  // センサーコントローラーを作成
  const controller = new SensorController(client);

  // 例1: 温度センサーの値に応じて色を変更
  // 温度が20-30度の範囲で、色相を青(240°)から赤(0°)に変化
  const tempMapper = controller.createColorMapper(
    20,  // 最小温度（寒い）
    30,  // 最大温度（暑い）
    240, // 青（寒色）
    0    // 赤（暖色）
  );
  controller.on('temperature', tempMapper);

  // 例2: 明るさセンサーの値に応じてLEDの明るさを調整
  // 0-1000ルクスの範囲で、明るさを20-100%に変化
  const brightnessMapper = controller.createBrightnessMapper(
    0,    // 最小ルクス
    1000, // 最大ルクス
    20,   // 最小明るさ%
    100   // 最大明るさ%
  );
  controller.on('light', brightnessMapper);

  // 例3: 音量レベルに応じて色相を変更
  // 0-100の音量で、色相を0-360度に変化 (赤→緑→青→赤)
  const colorMapper = controller.createColorMapper(
    0,   // 最小音量
    100, // 最大音量
    0,   // 赤
    360  // 赤(一周)
  );
  controller.on('sound', colorMapper);

  // 例4: 動きセンサーで電源のオン/オフ
  const motionTrigger = controller.createThresholdTrigger(
    0.5, // 閾値
    async () => {
      // 動きを検知したら点灯
      await client.setPower(true);
      await client.setBrightness(100);
      console.log(chalk.green('動き検知 - ライトオン'));
    },
    async () => {
      // 動きがなければ消灯
      await client.setPower(false);
      console.log(chalk.gray('動きなし - ライトオフ'));
    }
  );
  controller.on('motion', motionTrigger);

  // 例5: CO2濃度に応じてエフェクトを変更
  const co2Effects = controller.createEffectSwitcher([
    { min: 0, max: 800, effect: 'Northern Lights' },     // 良好
    { min: 801, max: 1200, effect: 'Meteor Shower' },    // 普通
    { min: 1201, max: 2000, effect: 'Flames' },          // 注意
  ]);
  controller.on('co2', co2Effects);

  // 例6: カスタムハンドラー - 複雑なロジック
  controller.on('custom', async (input) => {
    console.log(chalk.gray('カスタムセンサー入力:'), input);

    if (typeof input.value === 'number') {
      // 複数のパラメータを同時に変更
      await client.setColor({
        hue: (input.value * 3.6) % 360,
        sat: 100,
        brightness: Math.min(100, input.value),
      });
    }
  });

  // センサー入力をシミュレート
  console.log(chalk.cyan('センサーシミュレーションを開始します...\n'));

  try {
    // 温度変化のシミュレーション
    console.log(chalk.gray('温度センサーのシミュレーション:'));
    for (let i = 0; i < 5; i++) {
      const temp = 20 + Math.random() * 10;
      console.log(chalk.cyan(`  温度: ${temp.toFixed(1)}°C`));
      await controller.processSensorInput({
        type: 'temperature',
        value: temp,
        timestamp: Date.now(),
      });
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    // 明るさ変化のシミュレーション
    console.log(chalk.gray('\n明るさセンサーのシミュレーション:'));
    for (let i = 0; i < 5; i++) {
      const lux = Math.random() * 1000;
      console.log(chalk.cyan(`  照度: ${lux.toFixed(0)} lux`));
      await controller.processSensorInput({
        type: 'light',
        value: lux,
        timestamp: Date.now(),
      });
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    console.log(chalk.green('\n✓ シミュレーション完了!\n'));
  } catch (error: any) {
    console.error(chalk.red('\n✗ エラー:'), error.message);
    process.exit(1);
  }
}

main().catch(console.error);
