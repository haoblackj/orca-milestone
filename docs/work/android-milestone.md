---
title: Orca の Android アプリでもマイルストーンを見られるようにする
status: waiting
---

## 目的
Milestone が出しているゴールとタスクの進捗を、Orca の Android アプリでも見られるようにする。

- 出典: 端末からの入力（会話 0f75a492、2026-12-07 11:29、発言 60cc4641）
- 要旨（Claude の要約）: Android の Orca アプリでもマイルストーンを表示してほしい。理由の提示なし。

## いまの方針
保留中。Orca の Android アプリはプラグインを読み込まず、iPhone で見られる仕組みも Orca とは別のアプリ（agent-status-panel-ios）だと分かった。作り方の 3 案を示したところ、リーダーが保留にした。再開はリーダーの指示を待つ。

## 判明した事実
- Orca の Android アプリは stablyai/orca の `mobile/` にある React Native（Expo）のアプリで、パッケージ名は `dev.orca.app`、最新の APK は `android-v0.0.73`（2026-12-01、Pre-release）。デスクトップの Orca とは WebSocket RPC（Orca Relay、LAN、Tailscale）でつながる。（根拠: stablyai/orca の `mobile/README.md`、`mobile/app.json`、https://orca.dev/docs/mobile ）
- Orca の Android アプリはプラグインを読み込まない。`contributes.panels` を描く処理も、プラグインのデータをモバイルへ中継する RPC も見つからなかった。`orca-plugin.v2.schema.json` に mobile の記述は無く、プラグインの `env.client` は `'desktop'` だけ。（根拠: サブエージェントの調査、stablyai/orca の `skill-guides/orca-plugin-authoring/references/components.md`）
- プラグインのモバイル対応の要望 issue は open のままで、maintainer の返信は見つからなかった。（根拠: https://redirect.github.com/stablyai/orca/issues/16835 、 https://redirect.github.com/stablyai/orca/issues/43131 ）
- Orca の Android アプリには、Claude Code の `TodoWrite` のツール結果をトランスクリプト内に出すコードがある（`mobile/src/session/native-chat/transcript/tool-results/MobileNativeChatToolRun.tsx`）。Milestone が Claude に使わせる TaskCreate 系を扱うか、実機での見え方は未確認。
- 同じ作者の agent-status-panel（macOS で常駐する daemon）が、Claude Code と Codex の進捗を FCM で agent-status-panel-android（Android アプリ）へ送る。Orca の Android アプリとは別のアプリ。（根拠: https://github.com/andoshin11/agent-status-panel の README）
- iPhone で見られるのは、agent-status-panel-ios（Orca の iPhone アプリとは別のアプリ、リポジトリは非公開か削除済みで gh から読めない）が agent-status-panel の daemon の `status.json` を Tailscale 越しに読み、ウィジェット、通知、次の作業のボタンを出す仕組み。Orca の iPhone アプリがプラグインを出しているのではない。（根拠: agent-status-panel の README の「iPhone から読む」「次にやることをボタンで頼む」）
- agent-status-panel-android（Kotlin）は、Milestone のダークモードと同じ配色のホーム画面ウィジェットで全セッションのゴール、完了数、タスク一覧を出し、入力や許可を待つときに通知を出す。次の作業のボタンは無い。Play Store の配布は無く、`google-services.json`（Firebase）を置いて自分でビルドする（JDK 21、Android SDK 36、Android 13 以上）。（根拠: agent-status-panel-android の README）
- agent-status-panel の daemon は macOS 前提で、常駐は launchd（`launchctl`）、ログは `~/Library/Logs`。処理の本体は Node と `orca worktree ps` で、WSL でも動く見込みだが未確認。（根拠: agent-status-panel の `bin/agent-status-panel.mjs`、`src/orca-agents.mjs`）
- この WSL には Node 24.22.1、`~/.claude/sessions`、`~/.claude/tasks`、systemd のユーザーサービスがある。java、Android SDK、tailscale は無い。（根拠: 2026-12-07 に確認）

## 判断の経緯
### 2026-12-07 採用: 作業を保留にする
- 出どころ: 端末からの入力（会話 0f75a492、2026-12-07 11:48、発言 703dd10c）
- 要旨（Claude の要約）: Orca の Android アプリにはそのまま出せず、iPhone の仕組みも別アプリだと聞いて、いったん保留にする。
- 理由: 理由の提示なし。直前に示した事実は、どの案も Orca の Android アプリの中には出せないこと、案 1 と案 2 は常駐プロセスや外への公開が要ること。
- 状態: 有効

## いまの作業
なし（保留中）。直前の経緯: iPhone ではできると聞いた、というリーダーの入力（端末からの入力（会話 0f75a492、2026-12-07 11:34、発言 886b4be9））を受けて iPhone で見られる仕組みを調べ、作り方の 3 案を示した。

## 済んだこと
- Orca の Android アプリとプラグインの対応状況を調べた（上の「判明した事実」）。

## 残っていること
- 作り方の選択、設計書、計画、実装、検証。

## 次に Claude がすること
- なし。リーダーが再開を指示したら、「リーダーに決めてほしいこと」の作り方の選択から続ける。再開の時点で、Orca 本体のプラグインのモバイル対応（stablyai/orca の issue 16835）が進んでいないかを先に確かめる。

## リーダーに決めてほしいこと
- （保留中。再開するときに）作り方の選択。Claude の案: agent-status-panel-android と agent-status-panel の daemon を WSL で動かす（iPhone と同じ形のウィジェットと通知。daemon を systemd のユーザーサービスで常駐させ、Firebase のプロジェクトと APK のビルドが要る）。ほかの案: Milestone のワーカーが進捗のページを返し Android のブラウザで開く（Firebase 不要、ウィジェットと通知なし）、上流のプラグイン対応を待つ。答えで何が変わるか: 作るリポジトリ（agent-status-panel の fork か、このリポジトリか）と、常駐プロセスと外部サービスの有無。

## 参照
- なし
