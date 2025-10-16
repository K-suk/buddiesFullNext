# UBC Connect Security Setup Guide

## 概要
このガイドでは、UBC Connectアプリケーションのセキュリティを適切に設定する方法を説明します。

## 必要な環境変数

`.env`ファイルに以下の環境変数を設定してください：

```env
# Database
DATABASE_URL="postgresql://postgres:[YOUR_PASSWORD]@db.ickxuvqxmixaogxynubr.supabase.co:5432/postgres"

# Supabase
SUPABASE_URL="https://ickxuvqxmixaogxynubr.supabase.co"
SUPABASE_ANON_KEY="[YOUR_SUPABASE_ANON_KEY]"
SUPABASE_SERVICE_ROLE_KEY="[YOUR_SUPABASE_SERVICE_ROLE_KEY]"

# JWT Secret (強力なランダム文字列を生成してください)
JWT_SECRET="your-very-secure-jwt-secret-key-here"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## セキュリティ設定手順

### 1. データベーススキーマの作成
```bash
# Prismaクライアントを生成
npx prisma generate

# データベースにスキーマをプッシュ
npx prisma db push
```

### 2. RLSポリシーの適用
SupabaseダッシュボードのSQL Editorで以下のスクリプトを順番に実行してください：

1. `scripts/03_setup_rls_policies.sql` - 基本的なRLSポリシー
2. `scripts/04_enhanced_security_policies.sql` - 強化されたセキュリティポリシー

### 3. セキュリティテスト
```bash
# セキュリティ設定をテスト
# Supabase SQL Editorで実行
scripts/05_test_security.sql
```

## セキュリティ機能

### Row Level Security (RLS)
- すべてのテーブルでRLSが有効
- ユーザーは自分のデータのみアクセス可能
- 管理者のみ全データにアクセス可能

### データアクセス制御
- **Users**: 自分のユーザーデータのみ
- **Profiles**: 自分のプロフィールのみ
- **Queue Entries**: 自分のキューエントリのみ
- **Matches**: 参加しているマッチのみ
- **Messages**: 自分のマッチのメッセージのみ
- **Daily Quotas**: 自分のクォータのみ
- **Reports**: 自分が作成したレポートまたは自分に関するレポートのみ
- **User Blocks**: 自分が作成したブロックのみ

### 管理者権限
- レポートの閲覧・更新
- 全ユーザーデータのアクセス（必要に応じて）

## セキュリティチェックリスト

- [ ] 環境変数が正しく設定されている
- [ ] RLSがすべてのテーブルで有効
- [ ] 適切なポリシーが設定されている
- [ ] 匿名ユーザーがデータにアクセスできない
- [ ] 認証されたユーザーは自分のデータのみアクセス可能
- [ ] 管理者のみが全データにアクセス可能
- [ ] JWTシークレットが強力である
- [ ] データベース接続が暗号化されている

## トラブルシューティング

### "Unrestricted" が表示される場合
1. RLSポリシーが正しく適用されているか確認
2. ポリシーの構文エラーがないか確認
3. テーブルにRLSが有効になっているか確認

### アクセス拒否エラーが発生する場合
1. ユーザーが正しく認証されているか確認
2. ポリシーの条件が正しいか確認
3. 必要な権限が付与されているか確認

## 本番環境での追加考慮事項

1. **管理者権限の実装**: 実際の管理者テーブルを作成
2. **監査ログ**: 重要な操作のログを記録
3. **レート制限**: API呼び出しの制限
4. **データ暗号化**: 機密データの暗号化
5. **バックアップ**: 定期的なデータバックアップ
6. **監視**: セキュリティイベントの監視
