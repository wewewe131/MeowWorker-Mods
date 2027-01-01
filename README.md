# MeowWorker Mods

ModHub 的公开实验目录。这里保存作品的展示信息、运行要求和经过确认的版本信息。作品由作者自己发布，玩家从作者的 GitHub Releases 下载。

**发布 MeowWorker 插件** 请看[插件投稿指南](./PLUGINS.md)和[插件索引](./plugins.json)。插件商店与 ModHub 分开审核和展示。

## Mod 投稿

1. 把自己的 Mod 放在公开 GitHub 仓库中，在 README 写明适用游戏、版本、加载器、依赖和许可。
2. 在仓库的 **Releases → Draft a new release** 中创建标签，附上实际安装包并发布正式版本。请上传 ZIP、JAR、TMOD 或 DLL，GitHub 自动生成的源码压缩包不能用作安装包。
3. 使用 Modra「我的创作」发布时，确认一次即可发布 Release 并自动发起收录 PR。也可以[直接发起收录申请](https://github.com/wewewe131/MeowWorker-Mods/issues/new?template=submit.yml)。更新版本和申请下架也可使用此入口。

提交后由维护者核对来源和发布权限。只有合入主分支的项目才会出现在站内列表。不要在投稿中填写密码、令牌、私有下载地址或本地路径。收录不代表平台保证文件安全或兼容。

## 维护目录

[公开索引](./mods.json) 使用 UTF-8 JSON。每个项目对应一个游戏编号、一条标准 GitHub 仓库地址和一段简短介绍。同一仓库只登记一次。可选的 `release` 字段固定一个正式版本的包名、字节数和 SHA-256。未固定文件时，读者仍能前往作者仓库查看。

作品名 `name` 和署名 `author` 默认取仓库名和所有者，有差异时才填写。若该标签的仓库根目录公开了图标，可填 `"icon": "icon.png"`。版本沿用 `release.tag`。

`loader` 记录运行时加载器，例如 `native` 或 `tModLoader`。`dependencies` 只列必需的前置 Mod ID。空数组表示确认无前置，省略表示未知。两项供下载前查看，安装时仍校验附件并读取包内声明。目录不保存本机路径、源码清单或安装指令。

维护者核实作者、许可及游戏后，可在本仓库根目录用 Node 24 生成条目。下列示例中的参数需换成申请中的实际值。

```sh
node add.mjs GAME_ID https://github.com/OWNER/REPO "一句话介绍" FILE.zip
node validate.mjs
```

可在文件名后追加一份 JSON 文件路径，提供上述可选字段。换版本时重新核对，避免沿用旧版依赖。工具只读取最新正式 Release 的元数据。出现多个安装包时要明确选择文件。不会执行投稿仓库的代码或下载文件。审核变更后通过拉取请求更新 `mods.json`。索引中的摘要用于核对文件，发布新版本后需重新审核。
