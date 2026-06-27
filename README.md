# geonicdb-sample-code

GeonicDBのAI連携(tools.json/search_by_location)を試すサンプルコード。
`GEONICDB_URL`を自分のGeonicDBインスタンスに向けて実行。
`ANTHROPIC_API_KEY`をenvに設定してください。

詳細: https://docs.geonicdb.com

## サンプル一覧

| ファイル | 概要 |
|---------|------|
| `01-batch-insert.sh` | NGSI-LDエンティティ一括投入 (駐車場サンプル) |
| `02-claude-tool-call.mjs` | tools.json取得 → Claude Tool Use → GeonicDB検索の往復 |
| `03-geocoding-test.mjs` | 座標なし地名クエリの実行例 (Claudeが座標を自律補完) |

## 前提条件

- GeonicDBインスタンスが起動していること
- Node.js 18以上 (ESM対応)
- `@anthropic-ai/sdk` がインストール済み (`npm install @anthropic-ai/sdk`)

## 使い方

```bash
# NGSI-LDエンティティをまとめて投入
GEONICDB_URL=http://localhost:3000 bash 01-batch-insert.sh

# Claude × GeonicDB Tool Use の連携デモ
GEONICDB_URL=http://localhost:3000 ANTHROPIC_API_KEY=sk-... node 02-claude-tool-call.mjs

# 座標省略でClaudeが地名から自律補完するか検証
GEONICDB_URL=http://localhost:3000 ANTHROPIC_API_KEY=sk-... node 03-geocoding-test.mjs
```

## License

MIT
