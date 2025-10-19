import { DeviceDiscovery } from '../discovery';
import { NanoleafClient } from '../nanoleaf-client';
import { saveConfig, SavedConfig } from '../utils/config';
import chalk from 'chalk';
import prompts from 'prompts';

async function main() {
  console.log(chalk.blue.bold('\n🌈 Nanoleaf セットアップウィザード\n'));

  // Step 1: Device Discovery
  console.log(chalk.cyan('ステップ 1: デバイス検索'));
  const discovery = new DeviceDiscovery();

  console.log(chalk.gray('ネットワークをスキャン中... (最大8秒)'));
  const devices = await discovery.discover(8000);

  let selectedDevice;

  if (devices.length === 0) {
    console.log(chalk.yellow('\n⚠️  自動検出できませんでした。'));

    const { manualSetup } = await prompts({
      type: 'confirm',
      name: 'manualSetup',
      message: 'IPアドレスを手動で入力しますか?',
      initial: true,
    });

    if (!manualSetup) {
      console.log(chalk.gray('\nセットアップをキャンセルしました。'));
      process.exit(0);
    }

    const { ip, port } = await prompts([
      {
        type: 'text',
        name: 'ip',
        message: 'IPアドレスを入力してください:',
        initial: '192.168.1.100',
        validate: (value) =>
          /^\d+\.\d+\.\d+\.\d+$/.test(value) || '正しいIPアドレスを入力してください',
      },
      {
        type: 'number',
        name: 'port',
        message: 'ポート番号:',
        initial: 16021,
      },
    ]);

    selectedDevice = {
      name: 'Nanoleaf Device',
      ip,
      port,
    };
  } else {
    console.log(chalk.green(`\n✓ ${devices.length}台のデバイスが見つかりました:\n`));

    if (devices.length === 1) {
      selectedDevice = devices[0];
      console.log(chalk.cyan(`  ${selectedDevice.name} (${selectedDevice.ip})`));
    } else {
      const choices = devices.map((device, index) => ({
        title: `${device.name} (${device.ip})`,
        value: index,
      }));

      const { deviceIndex } = await prompts({
        type: 'select',
        name: 'deviceIndex',
        message: 'デバイスを選択してください:',
        choices,
      });

      selectedDevice = devices[deviceIndex];
    }
  }

  console.log(chalk.green(`\n✓ デバイス選択: ${selectedDevice.name}\n`));

  // Step 2: Authorization
  console.log(chalk.cyan('ステップ 2: 認証'));
  console.log(chalk.yellow.bold('\n⚠️  重要: デバイスの電源ボタンを5-7秒間押し続けてください\n'));

  const { ready } = await prompts({
    type: 'confirm',
    name: 'ready',
    message: '電源ボタンを押し続けましたか? (LEDが点滅します)',
    initial: false,
  });

  if (!ready) {
    console.log(chalk.gray('\nセットアップをキャンセルしました。'));
    process.exit(0);
  }

  const client = new NanoleafClient({
    ip: selectedDevice.ip,
    port: selectedDevice.port,
  });

  console.log(chalk.gray('\n認証トークンを取得中...'));

  try {
    const authToken = await client.authorize();
    console.log(chalk.green('\n✓ 認証成功!\n'));

    // Step 3: Verify connection
    console.log(chalk.cyan('ステップ 3: 接続確認'));
    const info = await client.getInfo();

    console.log(chalk.green('✓ 接続確認完了\n'));
    console.log(chalk.gray(`  デバイス名: ${info.name}`));
    console.log(chalk.gray(`  モデル: ${info.model}`));
    console.log(chalk.gray(`  ファームウェア: ${info.firmwareVersion}`));
    console.log(chalk.gray(`  パネル数: ${info.panelLayout.layout.numPanels}`));

    // Step 4: Save configuration
    const config: SavedConfig = {
      ip: selectedDevice.ip,
      port: selectedDevice.port,
      authToken,
      name: info.name,
    };

    saveConfig(config);
    console.log(chalk.green(`\n✓ 設定を保存しました: .nanoleaf-config.json\n`));

    // Step 5: Test
    const { testConnection } = await prompts({
      type: 'confirm',
      name: 'testConnection',
      message: 'デバイスを識別しますか? (パネルが点滅します)',
      initial: true,
    });

    if (testConnection) {
      await client.identify();
      console.log(chalk.green('\n✓ デバイスが点滅しました!\n'));
    }

    // Success message
    console.log(chalk.blue.bold('\n🎉 セットアップ完了!\n'));
    console.log(chalk.gray('次のコマンドでサンプルを実行できます:'));
    console.log(chalk.cyan('  npm run example\n'));

  } catch (error: any) {
    console.error(chalk.red('\n✗ 認証に失敗しました:'), error.message);
    console.log(chalk.yellow('\n以下を確認してください:'));
    console.log(chalk.gray('  • 電源ボタンを5-7秒間押し続けたか'));
    console.log(chalk.gray('  • LEDが点滅していたか'));
    console.log(chalk.gray('  • IPアドレスが正しいか'));
    console.log(chalk.gray('  • デバイスがネットワークに接続されているか\n'));
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(chalk.red('\n✗ エラーが発生しました:'), error);
  process.exit(1);
});
