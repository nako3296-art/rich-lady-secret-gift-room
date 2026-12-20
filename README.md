# RICH LADY SECRET GIFT ROOM

公式LINE登録者向けプレゼントサイト。

公開用ファイルはルートへまとめて配置しています。content.jsonが公開コンテンツ設定、admin.htmlが設定編集補助ツールです。admin.htmlで保存したcontent.jsonをこのリポジトリのcontent.jsonへ反映し、同時に保存したContentConfig.gsでGASを更新してください。

通知先メール・管理スプレッドシートIDはGASスクリプトプロパティのみで管理し、ここへ追加しないでください。

元のフォルダ構成を持つ編集用ソース・導入手順・テストは、ローカルのsecret-gift-roomに保存しています。公開用への変換はtools/build-public.mjsで再生成できます。
