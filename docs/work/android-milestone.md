---
title: Orca の Android アプリでもマイルストーンを見られるようにする
status: waiting
---

## 目的
Milestone が出しているゴールとタスクの進捗を、Orca の Android アプリでも見られるようにする。

- 出典: 端末からの入力（会話 0f75a492、2026-12-07 11:29、発言 60cc4641）
- 要旨（Claude の要約）: Android の Orca アプリでもマイルストーンを表示してほしい。理由の提示なし。

## いまの方針
Orca の Android アプリはプラグインを読み込まないため、Milestones パネルをそのまま出す道は無い。作り方を選ぶ前に、Android で見たい理由（どこで何を判断したいか）をリーダーに聞いている。

## 判明した事実
- Orca の Android アプリは stablyai/orca の `mobile/` にある React Native（Expo）のアプリで、パッケージ名は `dev.orca.app`、最新の APK は `android-v0.0.73`（2026-12-01、Pre-release）。デスクトップの Orca とは WebSocket RPC（Orca Relay、LAN、Tailscale）でつながる。（根拠: stablyai/orca の `mobile/README.md`、`mobile/app.json`、https://orca.dev/docs/mobile ）
- Orca の Android アプリはプラグインを読み込まない。`contributes.panels` を描く処理も、プラグインのデータをモバイルへ中継する RPC も見つからなかった。`orca-plugin.v2.schema.json` に mobile の記述は無く、プラグインの `env.client` は `'desktop'` だけ。（根拠: サブエージェントの調査、stablyai/orca の `skill-guides/orca-plugin-authoring/references/components.md`）
- プラグインのモバイル対応の要望 issue は open のままで、maintainer の返信は見つからなかった。（根拠: https://redirect.github.com/stablyai/orca/issues/16835 、 https://redirect.github.com/stablyai/orca/issues/43131 ）
- Orca の Android アプリには、Claude Code の `TodoWrite` のツール結果をトランスクリプト内に出すコードがある（`mobile/src/session/native-chat/transcript/tool-results/MobileNativeChatToolRun.tsx`）。Milestone が Claude に使わせる TaskCreate 系を扱うか、実機での見え方は未確認。
- 同じ作者の agent-status-panel（macOS で常駐する daemon）が、Claude Code と Codex の進捗を FCM で agent-status-panel-android（Android アプリ）へ送る。Orca の Android アプリとは別のアプリ。（根拠: https://github.com/andoshin11/agent-status-panel の README）

## 判断の経緯
なし

## いまの作業
Android で見たい理由をリーダーに聞いている。答えで、別アプリやブラウザで見る形を許せるか、Orca の Android アプリの中に出すことが必須かが決まる。

## 済んだこと
- Orca の Android アプリとプラグインの対応状況を調べた（上の「判明した事実」）。

## 残っていること
- 作り方の選択、設計書、計画、実装、検証。

## 次に Claude がすること
- リーダーの答えを受けて、作り方の案を比べて提示する。

## リーダーに決めてほしいこと
- Android で見たい理由（どこで何を判断したいか）。答えで何が変わるか: Orca の Android アプリの中に出すことが必須なら、上流のプラグイン対応を待つか Orca 本体の fork が要る。別のアプリやブラウザで見てよいなら、この plugin 側で作れる。

## 参照
- なし
