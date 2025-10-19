# Contributing to Nanoleaf Controller

Nanoleaf Controllerへの貢献ありがとうございます！

## 開発環境のセットアップ

1. リポジトリをクローン
```bash
git clone https://github.com/osakana/nanoleaf-controller.git
cd nanoleaf-controller
```

2. 依存関係をインストール
```bash
npm install
```

3. Nanoleafデバイスをセットアップ
```bash
npm run setup
```

## 開発ワークフロー

### ブランチ戦略
- `main` - 安定版
- `develop` - 開発版
- `feature/*` - 新機能
- `fix/*` - バグ修正

### コーディング規約
- TypeScriptの厳格モードを使用
- コードはビルドエラーなしでコンパイルできること
- 意味のある変数名・関数名を使用
- 適切なコメントを追加（特に複雑なロジック）

### コミットメッセージ
わかりやすいコミットメッセージを心がけてください：

```
feat: センサー入力の新しいマッパーを追加
fix: デバイス検出のタイムアウト問題を修正
docs: READMEにトラブルシューティングセクションを追加
refactor: NanoleafClientのエラーハンドリングを改善
```

## プルリクエスト

1. フォークしてブランチを作成
2. 変更を実装
3. ビルドが通ることを確認: `npm run build`
4. プルリクエストを作成

### プルリクエストのチェックリスト
- [ ] コードがビルドできる
- [ ] 既存の機能が壊れていない
- [ ] 新機能にはサンプルコードがある（該当する場合）
- [ ] READMEを更新（該当する場合）

## バグレポート

バグを見つけた場合は、以下の情報を含めてIssueを作成してください：

- 問題の説明
- 再現手順
- 期待される動作
- 実際の動作
- 環境（Node.jsバージョン、OS、Nanoleafモデル等）

## 機能リクエスト

新機能のアイデアがある場合は、Issueで提案してください：

- 機能の説明
- ユースケース
- 実装案（あれば）

## 質問・サポート

質問がある場合は、GitHubのDiscussionsまたはIssueで聞いてください。

ありがとうございます！
