# Twitch Chat Seek

配信者向けのTwitchアーカイブ画面で、チャット本文または時刻を左クリックすると、その発言時点に移動します。分析パネルとチャットの配置はそのままです。

## 導入

1. ブラウザに [Tampermonkey](https://www.tampermonkey.net/) を導入します。
2. [Twitch-Chat-Seek.user.js](Twitch-Chat-Seek.user.js) を開き、ファイルの内容をすべてコピーします。ZIP版の場合は展開して中のファイルをテキストエディターで開きます。
3. Tampermonkey の「新規スクリプトを追加」で初期コードをすべて置き換え、保存します。更新時は既存のスクリプトを編集し、旧版や診断版との重複を避けます。
4. Twitch のVODページを再読み込みします。

## 使い方

動画を再生し、チャットリプレイで戻りたい発言の本文か時刻をクリックします。例えば、1:02:03 をクリックすると再生開始から3,723秒の位置に移動します。ユーザー名、リンク、ボタン、修飾キー付きクリック、文字列選択中の操作は対象外です。

## 動作環境と制限

- スクリプト自体は外部通信やチャットの保存を行いません。
- 反応がない場合は、拡張機能のユーザースクリプト実行許可と Twitch へのアクセス許可、重複起動の有無を確認します。
- Twitch の画面構造や内部プレイヤーの変更で動作しなくなる場合があります。無効化は Tampermonkey で行い、ページを再読み込みします。

[変更履歴](CHANGELOG.md)

---

# English

## Twitch Chat Seek

In Twitch’s creator VOD view, left-click a chat message or timestamp to seek to that moment. The analytics panel and chat stay in place.

### Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. Open [Twitch-Chat-Seek.user.js](Twitch-Chat-Seek.user.js) and copy the entire file. For the ZIP version, extract it and open the script in a text editor.
3. In Tampermonkey, create a new script, replace all starter code and save. When updating, edit the existing script and avoid running older or diagnostic versions alongside it.
4. Reload the Twitch VOD page.

### Usage

Play the video and click the message text or time in chat replay. For example, 1:02:03 seeks to 3,723 seconds from the start. The script ignores usernames, links, buttons, modified clicks and clicks while text is selected.

### Environment and limitations

- The script makes no external requests and stores no chat messages.
- If clicks have no effect, check userscript permissions, Twitch site access and duplicate scripts.
- Twitch layout or internal player changes may break the script. Disable it in Tampermonkey and reload the page to turn it off.

[Changelog](CHANGELOG.md)
