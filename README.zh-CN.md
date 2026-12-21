# FB Cookie & UID Helper

[Chrome 应用商店](https://chromewebstore.google.com/detail/fglabidaiaemjbehijgkpbdccmmmphho) · [Microsoft Edge 加载项](https://microsoftedge.microsoft.com/addons/detail/fb-cookie-uid-helper-%E2%80%94-/kgffgoiahimopoppppilljeaonkmigjd) · [Firefox 附加组件](https://addons.mozilla.org/en-US/firefox/addon/fb-cookie-uid-helper/) · [English](README.md) · [隐私政策](PRIVACY.md) · [开源协议 (MIT)](LICENSE)

免费、免 Key、MIT 开源的极简 **Chrome / Microsoft Edge / Firefox** 浏览器扩展（Manifest V3）：用于纯本地 **Facebook Cookie 格式互转（JSON / Netscape `cookies.txt` / Header）**，以及快捷提取 **登录账号 UID（`c_user`）、个人号 UID、公共主页 Page ID、BM ID 与广告账户 ID**。**100% 浏览器本地计算，零联网请求。**

## 核心功能

- **一键读取当前 Facebook 标签页 Cookie**：在任意 `facebook.com` 页面点击读取，即刻转为标准 JSON（兼容常见 Cookie 扩展与自动化脚本）、Netscape（保留 `#HttpOnly_` 标记）或 Header 字符串，支持复制与下载文件。
- **纯离线粘贴转换与校验**：支持直接粘贴 JSON、Netscape、Header 或分隔符整行，自动识别输入格式、核查核心字段（`c_user`、`xs`、`datr`、`sb`、`fr`）、提示过期条目、按 Facebook 域名过滤并自动提取 `c_user` UID。
- **一键提取 UID / Page ID / BM ID / 广告账户 ID**：在任意 Facebook 个人主页、公共主页、商务管理平台或广告管理工具页点击提取，也支持离线粘贴网址或网页源码片段解析。
- **中英文双语界面**：弹窗右上角一键切换 EN / 中文。
- **零联网安全保障**：`manifest.json` 在 CSP 层直接锁定 `connect-src 'none'`，无后台常驻进程、无任何外部接口、无统计埋点、不保存任何 Cookie 或账号数据。

## 权限说明

严格最小权限原则（不申请 `<all_urls>`，无后台常驻脚本，无自动注入）：

- `activeTab`：仅在你主动点击弹窗按钮时读取当前激活标签页地址；
- `cookies` + `https://*.facebook.com/*`：仅在你点击「读取当前 FB 标签页」或「提取当前 FB 页面 ID」时只读获取当前 Facebook 标签页 Cookie，绝不修改或上传；
- `scripting`：仅在你点击「提取当前 FB 页面 ID」时，在当前 Facebook 标签页执行一次只读元数据提取。

## 安装使用

### 方式一：官方扩展商店一键安装（推荐）

- **Google Chrome**：**[FB Cookie & UID Helper — Chrome 应用商店](https://chromewebstore.google.com/detail/fglabidaiaemjbehijgkpbdccmmmphho)**
- **Microsoft Edge**：**[FB Cookie & UID Helper — Microsoft Edge 加载项](https://microsoftedge.microsoft.com/addons/detail/fb-cookie-uid-helper-%E2%80%94-/kgffgoiahimopoppppilljeaonkmigjd)**
- **Mozilla Firefox**（140 及以上）：**[FB Cookie & UID Helper — Firefox 附加组件](https://addons.mozilla.org/en-US/firefox/addon/fb-cookie-uid-helper/)**。首次点击「读取当前 FB 标签页」或「提取当前 FB 页面 ID」时，Firefox 会弹窗请你允许访问 `facebook.com`，允许前不会读取任何内容。

### 方式二：源码本地加载

1. 下载本仓库代码；
2. 打开 Chrome 访问 `chrome://extensions/`，开启右上角「开发者模式」；
3. 点击「加载已解压的扩展程序」，选择本项目下的 `extension/` 目录即可直接使用。

## 配套免安装网页版工具

如果不方便装扩展，也可以直接使用 [无忧跨境 WuYoo 实用工具](https://www.wuyookuajing.com/zh/tools/)（同样在浏览器本地运行）：

- [Facebook Cookie 格式转换与校验（网页版）](https://www.wuyookuajing.com/zh/tools/cookie-converter/)
- [Facebook 个号 UID 批量检活工具](https://www.wuyookuajing.com/zh/tools/facebook-check/)
- [2FA 双重验证 TOTP 验证码生成器](https://www.wuyookuajing.com/zh/tools/2fa/)
- [账号文本一键拆分与整理工具](https://www.wuyookuajing.com/zh/tools/account-formatter/)

## 开源协议

MIT License，详见 [LICENSE](LICENSE)。本工具为独立开源辅助扩展，与 Meta Platforms, Inc. 无关。
