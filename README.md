# LoopFarm: ブロック風ショートアニメの制作キット

「飼育・仕組み解説」ショートアニメを作るためのキットです。台本 → ナレーション → 3Dシーン → 字幕・BGM → 完成MP4、までをこのフォルダの中だけで作れます。

## ファイル
| パス | 役割 |
|---|---|
| `kit/kit.js` | 使い回す部品。ブロック（樹脂のような質感＋フチ取り）、断面が見えるジオラマ、人型キャラ、ニワトリ、吹き出しラベル、カメラ（周回式のキーフレーム）。`render(t)` は同じ時刻なら毎回同じ絵を返す |
| `episodes/chicken.js` | 第1弾の回のシーン。ビートの時刻は `timing.json` から文単位で拾う（`S('文の一部')`） |
| `episodes/chicken_beats.json` | フック文、黄色にするキーワード、PROBLEM / FIX バナーの設定 |
| `align.py` | 無音区間を手がかりに、台本の単語とナレーションの時刻を対応づける（音声認識は使わない）→ `timing.json` |
| `captions.py` | 1語ずつ出る字幕と上部バナーの `.ass` を作る（フォントは `fonts/LilitaOne.ttf`、OFLライセンス） |
| `music.py` | BGMをその場で合成する（オリジナル曲なのでクレジット表記は不要） |
| `render.js` | Playwright＋Chromium（SwiftShader）で描画する。4並列で約3フレーム/秒 |
| `make.sh` | 上の工程を一括で実行する |

## よく使うコマンド
```bash
npm i three@0.170
node render.js stills chicken 3 13 50        # 静止画で確認 → stills/
./make.sh chicken chicken_v4.mp4      # 鶏の回
./make.sh tortoise tortoise_v1.mp4    # リクガメの回
```

## 新しい回の作り方
1. `script_xxx.txt` を書き、ナレーションを `narr_xxx.wav` として置く。ナレーションは Higgsfield の `seed_audio`、声は Holden、`speech_rate` 10。1回に渡す文章は800文字くらいまでにする（約1,500文字では失敗した）。長い台本は2つに分けて作り、つないで `narr.wav` にする
2. `episodes/xxx.js` を作る。`chicken.js` の build() をひな形にして、`kit.js` の部品を使う
3. `episodes/xxx_beats.json` にフック、キーワード、バナーを書く
4. `./make.sh xxx xxx.mp4`

投稿の手順、投稿時間、説明欄の文章は `POSTING.md` にまとめてある。

## 説明欄の出典（鶏の回）
- アライグマは簡単な掛け金なら開けられる → 2段階の留め具やカラビナで防ぐ（各州の大学の公開講座による鶏小屋の害獣対策資料など）
- 鶏小屋の床に敷きわらを足し続けて、その場で堆肥にする方法（deep litter method）
- 鶏が卵を産み続けるには、1日14〜16時間の光が必要
- 卵の殻はよく乾かして砕いてから与えるとカルシウムの補給になる（カキ殻と併用）
- アメリカミズアブの幼虫は、サナギになる前に容器の外へ自分で這い出る（self-harvesting）
