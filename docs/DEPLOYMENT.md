# 部署与更新

## GitHub Pages

可使用独立 GitHub 仓库部署。以下为仓库所有者的首次配置。不要将导出的个人档案、音频备份和密钥加入仓库。

1. 在 GitHub 选择自己控制的账号，建立空仓库，例如 atelier-francais。根据套餐和隐私偏好选择可见性。Pages 网站通常公开，静态教材和构建文件可被访问。
2. 在仓库 Settings → Pages → Build and deployment 将来源设为 GitHub Actions。若尚未出现该选项，先完成首次推送再设置，并在 Actions 中重新运行。确认 Actions 和 GitHub Pages 环境允许 main 部署。
3. 在已获授权的终端执行以下命令。下载的源码压缩包没有 Git 历史，若使用压缩包，先在解压目录执行 git init -b main、git add . 和 git commit -m "Initial Atelier release"。

```sh
git remote add origin https://github.com/OWNER/atelier-francais.git
git push -u origin main
```

4. 打开 Actions → Verify and publish Atelier，检查 verify 和 deploy。实际网址以 deploy 输出为准。常规项目路径形如 `https://OWNER.github.io/atelier-francais/`。启用 Enforce HTTPS，并验证刷新 `#/lesson/a0-01`、试听、录音和备份。后续向 main 推送会重跑检查和部署。拉取请求只验证。
5. 应用采用相对 base、hash 路由和相对 manifest。工作流在 /atelier/ 子路径测试生产构建。首次联网完整加载后，Service Worker 预缓存约 12 MiB 静态资源，含内置语音，不缓存第三方账号接口。更新后重新打开应用获得新资源。iPhone Safari 使用分享菜单的「添加到主屏幕」。如发现浏览器与主屏幕版档案分开，请先导出备份再导入。系统可能回收本地存储。

## 可选 Supabase

1. 在个人项目 SQL Editor 执行 [schema.sql](../supabase/schema.sql)，在 Auth 建立自己的邮箱密码账号，私人站点建议关闭公开注册。表的读写依赖 auth.uid()。启用前用两个真实测试账号复核隔离。账号 A 写入后账号 B 的客户端查询不应出现 A 的记录，以 B 更新 A 的行应影响零行。控制台管理员角色绕过 RLS，不能用于这项验证。
2. 在仓库 Settings → Secrets and variables → Actions → Variables 设置 VITE_SUPABASE_URL 和 VITE_SUPABASE_PUBLISHABLE_KEY 并重新构建。本机调试时将同名变量写入被忽略的 .env.local，重启开发服务。仅允许 HTTPS 项目 URL 和公开 publishable key 或兼容的 anon 公钥。不要把数据库密码、service_role、私密 API key 写入前端或 Git。
3. 访客数据不会自动上传。迁移时在「设置」导出访客备份，登录后导入，核对同步状态。在另一台设备登录同一账号，在两端分别给不同课添加笔记，断网再联网，确认两条均保留。避免同时编辑同一笔记。
4. 登录状态下清空账号档案会清空云端学习记录和本机该档案，保留空的同步版本标记。远端设备上的录音须逐台删除。退出切回访客，仍保留本地离线副本。若要注销 Auth 身份，由项目所有者在管理后台删除账号。私人设备也应定期导出离线备份。

未配置这些变量时，站点继续使用本机存储。真实云端和 GitHub 托管状态见 [进度](PROGRESS.md)。

## 正式站点的客户端配置

Althussers/atelier-francais 的 main 分支通过 GitHub Actions 构建时默认启用指定的 Supabase 项目。若配置仓库 Actions Variables，必须同时设置项目地址和公开密钥。其他仓库及本地开发没有默认云端连接。浏览器中的 publishable key 是公开标识，访问控制由 Supabase 登录与数据库行级策略执行。请在创建个人账号后关闭公开注册，保留 Email 登录。

先在原来学习的浏览器导出备份，再在正式站点「设置 → 跨设备同步」登录。若原先有访客记录，首次登录后在该设备导入备份并立即同步。另一台设备只需登录同一学习账号，避免重复导入。验证时可在电脑上给一课写一条临时笔记，手机登录后点击立即同步，检查同一课。录音仅在本机，退出登录仍保留账号的本机离线缓存。
