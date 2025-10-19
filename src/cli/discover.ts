import { DeviceDiscovery } from '../discovery';
import chalk from 'chalk';

async function main() {
  console.log(chalk.blue.bold('\n🔍 Nanoleaf デバイス検索中...\n'));

  const discovery = new DeviceDiscovery();

  try {
    const devices = await discovery.discover(8000);

    if (devices.length === 0) {
      console.log(chalk.yellow('⚠️  デバイスが見つかりませんでした。'));
      console.log(chalk.gray('\n以下を確認してください:'));
      console.log(chalk.gray('  • Nanoleafデバイスの電源が入っているか'));
      console.log(chalk.gray('  • 同じネットワークに接続されているか'));
      console.log(chalk.gray('  • ファイアウォールがmDNSをブロックしていないか\n'));
      process.exit(1);
    }

    console.log(chalk.green.bold(`✓ ${devices.length}台のデバイスが見つかりました:\n`));

    devices.forEach((device, index) => {
      console.log(chalk.cyan(`[${index + 1}] ${device.name}`));
      console.log(chalk.gray(`    IP: ${device.ip}`));
      console.log(chalk.gray(`    Port: ${device.port}`));
      if (device.model) {
        console.log(chalk.gray(`    Model: ${device.model}`));
      }
      if (device.id) {
        console.log(chalk.gray(`    ID: ${device.id}`));
      }
      console.log();
    });

    console.log(chalk.blue('\n次のステップ:'));
    console.log(chalk.gray('  1. 上記のIPアドレスをメモしてください'));
    console.log(chalk.gray('  2. セットアップを実行: npm run setup\n'));

  } catch (error) {
    console.error(chalk.red('\n✗ エラーが発生しました:'), error);
    process.exit(1);
  }
}

main();
