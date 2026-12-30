# MeowWorker 插件投稿

[申请收录、更新或下架](https://github.com/wewewe131/MeowWorker-Mods/issues/new?template=plugin.yml) · [插件索引](./plugins.json) · [游戏 Mod 投稿](./README.md)

## 作者发布

1. 在自己的公开 GitHub 仓库说明插件用途、适用范围、所需权限、兼容版本和许可。请勿提交签名私钥、令牌和用户数据。
2. 用 MeowWorker 的插件打包工具制作签名 ZIP。在 GitHub Releases 发布正式版本，把 ZIP 作为附件上传。自动生成的源码压缩包无法安装。升级时沿用原插件 ID 和签名密钥，提高版本号。
3. 在「插件商店 → 社区」粘贴公开仓库首页地址，查询后填写 `plugin.json` 中的 `id` 和一句话简介。打开 GitHub 投稿草稿，核对后亲自提交。也可以用上方的申请表，注明希望收录的版本和 ZIP 文件名。

审核合入主分支后，插件商店会列出这一条目。此处只存索引，安装包留在作者的 GitHub Releases。仓库预览和审核收录都不代表安全保证。

## 玩家安装

下载后在插件商店点「安装」，选择签名 ZIP，核对来源、插件标识和权限。原生插件可能读写文件、联网和启动进程。只有信任作者时才同意安装。

## 维护者审核

先核对作者身份、发布授权、源代码、权限声明及签名包的清单 ID。更新时核对签名身份和版本变化。请勿运行投稿代码。使用可信分支上的脚本读取作者最新正式版本的附件元数据。

```sh
node add.mjs --plugin PLUGIN_ID https://github.com/OWNER/REPO "一句话介绍" FILE.zip
node validate.mjs --plugins
```

每个仓库和每个插件 ID 在插件索引中只能出现一次。条目包含 `pluginId`、`repository` 和 `summary`。有可下载文件时，`release` 固定标签、文件名、大小及 SHA-256。移除 `release` 只保留仓库链接。发布新版本后重新审核。通过拉取请求更新 `plugins.json`，请勿在这里上传安装包。
