# PyQuest · Python 冒险岛

[直接登录](https://bennix.github.io/PythonGameAny/login.html) · [在线学习](https://bennix.github.io/PythonGameAny/) · [知识手册](https://bennix.github.io/PythonGameAny/#book) · [代码实验室](https://bennix.github.io/PythonGameAny/#lab)

12 周中文 Python 课程，含 69 个可运行示例、12 道编程任务和 48 道游戏题。第 4 周和第 11 周均为自主练习。

## 学生使用

1. 点右上角「登录」，输入本班学号。体验账号为 `test`，进度共用。未登录也可以练习，访客记录只存本机，登录后不合并。
2. 在每周最后一节点「完成学习」获得 20 XP。编程任务通过全部三组输出检验获得 50 XP。用方向键或按钮收集四颗宝石、答题并打开宝箱获得 30 XP。每项首次完成计分一次。每周三颗星解锁一枚徽章。
3. [交互输入示例](https://bennix.github.io/PythonGameAny/#week/1/read/3) 遇到 `input()` 时会等待输入，按回车或点「发送」继续。展开「预填输入」后按行读取。不支持 WebAssembly JS Promise Integration 的浏览器使用运行前预填模式。「提交检验」始终读取任务测试数据。
4. [文件练习](https://bennix.github.io/PythonGameAny/#week/11/read/1) 可展开「预置文件」修改样例、还原和下载。在代码实验室可以用相对路径读取全部 10 个文件。运行结果会列出工作目录下新建或改写的文件，离开页面或重跑前请下载需要保存的结果。代码与文件内容只在浏览器内处理。
5. [清洗、分组和图表](https://bennix.github.io/PythonGameAny/#week/12/read/7) 使用 grades.csv。修改分数并重跑可比较均分变化，下载 result.csv 和 PNG。Matplotlib 和 Pandas 绘图支持中文标注，单次运行最多显示 4 幅图。图表字体为 Noto Sans CJK SC 2.004 的常用汉字子集，许可见 assets/chart-font-LICENSE.txt。
6. 每次执行使用独立的 Pyodide Web Worker。按 Ctrl / Command + Enter 可运行编辑器代码。代码草稿保留在本机，避免在公用设备上输入隐私内容。首次执行需下载解释器和依赖包。

## 教师使用

输入 `admin` 或 `admin2` 和对应的管理员密码。教师仅能查看与导出自己管理的教学班。学生按学号自动归班，`test` 单独体验。登录后进入「班级进度」，点「刷新」获取最新数据。导出的 UTF-8 CSV 包含学号、教学班号、课程、学期、通关周数、星星、XP、徽章、最近获星时间和每周已完成项目。导出文件含学号，请妥善保管。使用后点击右上角账号退出。

免密学号仅适合课堂练习。知道学号的人可以进入对应学习档案。完成记录来自客户端，不用于考试身份验证或防作弊。服务端只保存名单、会话、限流记录和学习事件，不保存练习代码、姓名或原始点名表。管理员会话有效期 1 小时，学生会话 24 小时。网络异常时进度暂存本机，恢复网络或重新登录同一账号时重试。

## 本地开发与发布

```sh
npm ci
npm test
npm run build
python3 -m http.server 8147 --directory dist --bind 127.0.0.1
```

使用 Node.js 22 和 curl，打开 http://127.0.0.1:8147/ 。构建时从 jsDelivr 获取指定版本的 Python 依赖并对照 Pyodide 清单验证 SHA-256。部署内容仅为 `dist`。推送 main 后由 GitHub Actions 发布至 Pages。Pages 的 Source 选择 GitHub Actions。

后端为独立 Cloudflare Worker 和 D1。部署前为自己的实例建立数据库，替换 `wrangler.toml` 的绑定、`api/index.js` 的来源域名和 `app.js` 的服务地址。运行以下命令时，点名表需位于仓库外部，A1 和 A2 含学期、教学班号与课程名称，B4 为学号列标题，后续为 11 位字母数字学号。请勿上传点名表、密钥或导出的进度。

```sh
npx wrangler d1 execute python-game-any-progress --remote --file api/schema.sql
npx wrangler deploy
npx wrangler secret put ADMIN_KEY
npx wrangler secret put ADMIN2_KEY
python3 tools/roster.py /path/to/first.xlsx /path/to/second.xlsx | npx wrangler secret bulk
```

名单工具依赖 openpyxl。两份点名表依次对应 `admin` 和 `admin2`，同时导入，学号必须唯一。班级进度按学期和教学班号分开存储。更新学生名单时只需运行最后一行，更新密码使用 secret put。后端不随 Pages 自动部署。账号服务优先通过 `bennix-pyquest.pages.dev` 的 Cloudflare 服务绑定连接同一个 Worker，连接异常时自动切换至原 workers.dev 域名。若需更新转发入口，在 `api/gateway` 目录下运行 `npx wrangler pages deploy --branch main`。网关不存储名单或密码。

## 制作与授权

- [HKUDS/Game-Anything](https://github.com/HKUDS/Game-Anything/tree/5583153eb942ab2e9d895acaa24a727dfe5f70c8) 提供浏览器模板的 makeKernel。`assets/kernel.js` 摘取其规则内核并改为 ES 模块，保留 MIT 许可。`game.js` 自定义地图、动作、答题、胜利和重玩规则，游戏中可通过 `window.__GA__` 使用种子、状态、合法操作、快照与恢复接口。自动测试覆盖 600 局。没有申请 GameHub 上架或官方认证。
- `tools/land.py` 为 Blender 5 原创体素建模和动画脚本。运行 `blender -b --factory-startup --python tools/land.py -- 0 1 2 3 4 5 6 7 8 9 10 11 12 motion` 生成静帧与 28 帧动作，再用 cwebp 和 img2webp 编码。`board.js` 使用 Three.js 实时渲染游戏，并为不支持 WebGL 的设备提供平面棋盘。
- 图标使用 Lucide，拉丁字体使用 Nunito。第三方资源由各自的开源许可授权。Python 运行时使用 [Pyodide](https://pyodide.org/) 0.27.7。

[MITNC-1.0](LICENSE) · [Independent work by bennix only / 仅限 bennix 可独立授权的原创内容](LICENSING.md)
