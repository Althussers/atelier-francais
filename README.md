# Atelier Français

面向中文母语学习者的私人法语学校。当前版本 0.1.0 支持不登录、不配置付费服务，在浏览器内完成学习。详细范围和验证状态见 [进度](docs/PROGRESS.md)。

## 本地运行

使用 Node.js 24 和 npm，在项目根目录执行以下命令。

```sh
npm ci
npm run dev -- --port 3000
```

浏览器访问终端给出的本地地址。开发模式不安装离线缓存。体验完整版本时执行以下命令。

```sh
npm run build
npm run preview -- --port 4173
```

## 第一次上课

1. 首页「调整计划」可更改每日时长、新词数、复习上限和作业强度。默认 60 分钟，也可在系统课程自由选课。
2. 从 A0 第一课开始。点听字母名称，输入名字逐字母拼读，再练对话与四道课堂题。手机可用答案框下方的法语字符键。
3. 独立表达后再看范例，完成自评和课堂小结。提交作业后查看反馈，错误项可单独订正。复习中心按每个知识点的作答历史排期。
4. 在专项训练中做听写和跟读。启用录音需要 HTTPS 或 localhost 及麦克风权限。内置语音为合成音。语音识别可选，可能由浏览器厂商联网处理，匹配结果只比较文字。
5. 由「设置 → 数据与备份」导出 JSON。学习数据按浏览器和站点来源隔离，清理站点数据、切换域名或端口前务必备份。访客和登录账号分开存储。录音默认只在本机，可显式加入备份。备份未加密。

## 检查与更新

```sh
npm test
npm run build
npx playwright install chromium
npm run e2e
PW_CLOUD_TEST=1 npm run e2e
```

端到端测试创建独立浏览器上下文，使用虚拟麦克风。生产子路径和离线验证命令见 [.github/workflows/pages.yml](.github/workflows/pages.yml)。新增内容按 [内容标准](docs/CONTENT_STANDARD.md) 更新数据和音频，运行全部检查。主分支推送与部署、可选云服务配置见 [部署说明](docs/DEPLOYMENT.md)。

## 项目资料

[产品说明](docs/PRODUCT.md) · [教学大纲](docs/CURRICULUM.md) · [架构与决策](docs/ARCHITECTURE.md) · [语音授权与生成](docs/AUDIO.md) · [路线图](docs/ROADMAP.md) · [更新记录](CHANGELOG.md)
