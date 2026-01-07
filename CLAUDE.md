# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Vue 3、TypeScript、Viteで構築されたタイムトラッキング用のChrome拡張機能。Chrome storage APIを使用してタスクとイベントを記録します。

## 開発コマンド

```bash
# 依存関係のインストール
pnpm install

# 開発サーバーの起動
pnpm dev

# 型チェック
pnpm type-check

# プロダクションビルド
pnpm build

# プロダクションビルドのプレビュー
pnpm preview
```

## アーキテクチャ

### Chrome拡張機能の構造

- **マニフェスト**: `public/manifest.json` - Chrome Extension manifest v3の設定ファイル
- **ポップアップUI**: `index.html` が拡張機能のポップアップとして機能（manifestの`action.default_popup`で定義）
- **ビルド出力**: `dist/`ディレクトリにビルドされた拡張機能が格納される
- **インストール**: chrome://extensions/ で`./dist`をパッケージ化されていない拡張機能として読み込む

### コード構成

```
src/
├── main.ts                    # Vueアプリのエントリーポイント
├── App.vue                    # タスク管理UIのメインコンポーネント
├── components/
│   ├── AppHeader.vue          # ヘッダー（CSVエクスポート機能を含む）
│   ├── AddTaskForm.vue        # タスク追加フォーム
│   └── TaskCard.vue           # 個別タスクの表示・操作コンポーネント
├── types/
│   └── task.ts                # Task、Event、EventTypeの型定義
└── utils/
    └── storage.ts             # Chrome storage APIのラッパー
```

### データモデル

- **Task**: id、name、eventsの配列を含む
- **Event**: id、taskId、eventType ('start'|'stop'|'memo')、content、createdAtタイムスタンプを含む
- すべてのデータは`chrome.storage.local` APIを使用して永続化される

### 主要なパターン

- ストレージ操作は非同期でChrome storage APIを使用
- タスクIDとイベントIDは`crypto.randomUUID()`で生成
- Vue Composition APIを`<script setup>`構文で使用
- パスエイリアス`@`は`./src`ディレクトリにマップされる

### タイムトラッキングのロジック

- タスクの状態はイベント履歴を分析して判定: 最新の'start'または'stop'イベントでタスクが進行中かどうかを決定 (App.vue:121-130)
- 合計時間の計算: ソートされたstart/stopイベントを反復処理し、各start-stopペア間の時間を合算 (App.vue:132-157)
- 進行中のタスクの場合、最後の'start'イベントから現在時刻までの時間を含める
- `currentTime` refが`setInterval`で毎秒更新され、ページをリロードせずにリアルタイム表示を実現
- タスク開始時、他の進行中のタスクは自動的に停止される (App.vue:59-74)

### UIの機能

- タスクごとのイベント履歴の折りたたみ機能（デフォルト: 折りたたみ状態）
- 進行中タスクの累計時間のリアルタイム表示
- CSV エクスポート機能（Excelで正しく開けるようBOM付き、App.vue:174-215）
- タスクの状態に応じた動的なボタン表示（「開始」または「中断」ボタンを切り替え）
- 最新イベント時刻順でタスクをソート表示（App.vue:18-28）
- タスク並び替え時のアニメーション（TransitionGroup使用）
- タスクがない時の空の状態メッセージ

### 型定義

Chrome APIの型定義は`@types/chrome`パッケージで提供され、devDependenciesとしてインストールされています。
