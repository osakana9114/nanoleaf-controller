import chalk from "chalk";
import { NanoleafClient } from "../src/nanoleaf-client";
import { loadConfig } from "../src/utils/config";

async function main() {
  // 設定ファイルから読み込み
  const config = loadConfig();

  if (!config) {
    console.log(chalk.yellow("⚠️  設定ファイルが見つかりません"));
    console.log(chalk.gray("\n以下のコマンドでセットアップしてください:"));
    console.log(chalk.cyan("  npm run setup\n"));
    process.exit(1);
  }

  console.log(chalk.blue(`\n🌈 ${config.name || "Nanoleaf"} を制御します\n`));

  const client = new NanoleafClient({
    ip: config.ip,
    port: config.port,
    authToken: config.authToken,
  });

  try {
    // デバイス情報を取得
    const info = await client.getInfo();
    console.log(chalk.gray("デバイス:", info.name));
    console.log(chalk.gray("モデル:", info.model));
    console.log(chalk.gray("パネル数:", info.panelLayout.layout.numPanels));
    console.log();

    // 電源をオン
    console.log(chalk.cyan("電源をオン..."));
    await client.setPower(true);
    await sleep(1000);

    // 明るさを設定 (0-100)
    console.log(chalk.cyan("明るさを80%に設定..."));
    await client.setBrightness(80);
    await sleep(1000);

    // 色を設定 (HSB)
    console.log(chalk.cyan("色を緑に設定..."));
    await client.setColor({
      hue: 120, // 緑
      sat: 100,
      brightness: 80,
    });
    await sleep(2000);

    // エフェクトのリストを取得
    const effects = await client.getEffects();
    console.log(chalk.gray("\n利用可能なエフェクト:", effects.join(", ")));

    // エフェクトを設定
    if (effects.length > 0) {
      console.log(chalk.cyan(`\nエフェクトを設定: ${effects[0]}`));
      await client.setEffect(effects[0]);
      await sleep(3000);
    }

    console.log(chalk.green("\n✓ デモ完了!\n"));

    // デバイスを識別 (パネルが点滅)
    // await client.identify();
  } catch (error: any) {
    console.error(chalk.red("\n✗ エラー:"), error.message);
    process.exit(1);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

main();
