# Twitch Chat Seek

[English](#english) · [変更履歴](CHANGELOG.md)

## 概要

Twitch の配信者向けアーカイブ画面で、チャットリプレイの**発言本文または時刻を左クリック**すると、その発言時点に動画を移動するユーザースクリプトです。分析パネルとチャットの配置はそのままです。

## 開発の意図・背景

配信を見返すとき、チャットの反応を手がかりに該当シーンを探すことがあります。長い動画のシークバーで時刻を合わせる手間を省くため、発言に表示された経過時間から直接再生位置を指定できるようにしました。

## 使い方・クイックスタート

1. ブラウザに [Tampermonkey](https://www.tampermonkey.net/) を導入し、[ユーザースクリプトの実行](https://www.tampermonkey.net/faq.php?q=Q209) と Twitch へのアクセスを許可します。
2. [Twitch-Chat-Seek.user.js](Twitch-Chat-Seek.user.js) の内容を、先頭の `// ==UserScript==` から末尾までコピーします。ZIP から使う場合は展開して同じファイルを開きます。
3. Tampermonkey で新規スクリプトを作成し、初期コードをすべて置き換えて保存します。更新時は登録済みのスクリプトを編集し、旧版や診断版との二重起動を避けます。
4. Twitch の VOD ページを再読み込みして動画を再生します。たとえば `1:02:03` の発言をクリックすると、動画の先頭から **3,723秒** の位置に移動します。

ユーザー名、リンク、ボタン、修飾キー付きのクリック、文字列選択中のクリックは対象外です。反応がない場合は実行許可、重複登録、発言行の時刻表示を確認します。無効にするには Tampermonkey でスクリプトをオフにしてページを再読み込みします。

## 内部処理の詳細

1. **発言行を判定** — `www.twitch.tv` と `twitch.tv` の HTTPS ページで、フレーム内を除いてクリックを監視します。`/videos/数字` または `/チャンネル名/videos/数字` に一致するパスでは発言行を、それ以外では `chatColumn--` をクラス名に含む要素内の発言行だけを扱います。
2. **時刻を秒に変換** — 発言行の直下にある時刻を読みます。時は省略可、分は1〜2桁、秒は2桁で、分・秒はどちらも 0〜59 です。`9:03` と `1:02:03` は有効で、`9:3` と `60:00` は無視します。
3. **動画を選んで移動** — `clientWidth × clientHeight` が正で最大の `video` 要素を選びます。動画とその親要素から React の内部情報をたどり、プレイヤーの `seekTo()` を呼びます。見つからない場合や例外が発生した場合は、動画の `currentTime` に直接秒数を設定します。
4. **移動できなかった場合** — `seekTo()` の呼び出しから1.5秒後に、目標との差が **6秒超** かつクリック前からの移動が **6秒未満** なら、直接指定を1回だけ試します。パスが変わった場合、動画がページから外れた場合、シーク中の場合は中止します。次の有効なクリックで動画が見つかると、前の再試行を取り消します。

スクリプト自体は外部通信やチャットの保存を行いません。Twitch の画面構造や内部プレイヤーが変わると動作しなくなる場合があります。

## 免責事項

- 本プロジェクトの成果物は現状のまま提供されます。ご自身の責任でご利用ください。利用により生じたいかなる損害や不利益についても、法令で認められる範囲で、作者は一切の責任を負わず、補償も行いません。
- 十分なテストを行っていないため、不具合が残っている可能性があります。不具合をご報告いただいても、返信・調査・修正などの対応ができない場合があります。

---

# English

[Changelog](CHANGELOG.md#english)

## Overview

In Twitch's creator VOD view, **left-click a chat replay message or its timestamp** to seek to that moment. The userscript keeps the analytics panel and chat in place.

## Motivation and background

Chat reactions often point to a scene worth revisiting. The script uses the elapsed time shown beside a message so you can jump to the scene without lining up the playhead on a long timeline.

## Quick start and usage

1. Install [Tampermonkey](https://www.tampermonkey.net/) and allow [userscript execution](https://www.tampermonkey.net/faq.php?q=Q209) and access to Twitch.
2. Copy all of [Twitch-Chat-Seek.user.js](Twitch-Chat-Seek.user.js), including the header starting with `// ==UserScript==`. If using a ZIP, extract it and open the same file.
3. Create a new script in Tampermonkey, replace all starter code and save. For updates, edit the existing entry and avoid running older or diagnostic copies alongside it.
4. Reload the Twitch VOD page and play the video. Clicking a message marked `1:02:03` seeks to **3,723 seconds** from the start.

The script ignores usernames, links, buttons, modified clicks and clicks while text is selected. If nothing happens, check permissions, duplicate entries and whether the message row shows a timestamp. To turn it off, disable the script in Tampermonkey and reload the page.

## Implementation details

1. **Identify the row** — The script listens for clicks on top-level HTTPS pages on `www.twitch.tv` and `twitch.tv`. On paths matching `/videos/<id>` or `/<channel>/videos/<id>` with a numeric ID, it accepts matching message rows. On other paths the row must also be inside an element whose class contains `chatColumn--`.
2. **Convert the timestamp to seconds** — The timestamp must be a direct child of the message row. Hours are optional, minutes take one or two digits and seconds take two. Both minutes and seconds must be in the range 0–59. The parser accepts `9:03` and `1:02:03` and ignores `9:3` and `60:00`.
3. **Select a video and seek** — The script selects the `video` element with the largest positive `clientWidth × clientHeight`. It inspects React internals on the video and its ancestors for a player with `seekTo()`. If it cannot find one or the call throws, it sets the video's `currentTime` directly.
4. **Retry once if needed** — After 1.5 seconds, if the video is **more than 6 seconds** from the target and has moved **less than 6 seconds** from its original position, the script sets `currentTime` once. It skips this check if the path has changed, the video has been removed or a seek is in progress. A new valid click that finds a video cancels the pending retry.

The script itself makes no external requests and stores no chat messages. Changes to Twitch's markup or internal player may affect it.

## Disclaimer

- This project is provided “as is”. Use it at your own risk. To the extent permitted by applicable law, the author accepts no liability and provides no compensation for any damage, loss or other adverse consequences arising from its use.
- Testing has been limited, and bugs may remain. The author may be unable to respond to bug reports, investigate issues or provide fixes.
