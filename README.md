# 双色球研究室

Vue 3 + Vite 前端工程。`src/` 存放页面组件、样式、选号与回测算法；`public/draws.json` 存放历史开奖；`npm run build` 生成供 Render 发布的 `dist/`。

## 本地开发

需要 Node.js 20.19+。运行 `npm ci` 安装依赖，`npm run dev` 启动开发服务器。运行 `npm test` 验证选号与计奖逻辑，`npm run build` 打包，`npm run preview` 预览构建结果。回测计算使用 Web Worker。

## Render 部署

在 Render 中选择 **New → Static Site**，连接此仓库的 `main` 分支，并填写：

- Build Command：`npm ci && npm run build && npm test`
- Publish Directory：`dist`

也可以使用仓库根目录的 `render.yaml` 创建 Blueprint。现有 Render 站点仍可直接发布仓库中提交的 `dist/` 构建产物，无需改变当前发布目录。站点无需环境变量或数据库。

## 开奖数据更新

运行 `node scripts/update-draws.mjs` 可获取官方最新开奖，并检查与已有期号是否一致。优先查询[中国福利彩票接口](https://www.cwl.gov.cn/cwl_admin/front/cwlkj/search/kjxx/findDrawNotice?name=ssq&pageNo=1&pageSize=30&systemType=PC)；如果该接口限制 GitHub 服务器访问，则读取[上海市福利彩票发行中心的官方历史页](https://appsh.swlc.net.cn/shfcoc_datachart/datachart/ssq/lskj/ls_award.html)作为备用来源。只有数据完整且核对通过才会修改 `public/draws.json`。GitHub Actions 每天北京时间 23:17 和次日 08:23 尝试更新；也可在 Actions 页手动运行 **Update SSQ draw history**。有新数据时，任务重新构建 `dist/`，将数据与构建产物一并提交到 `main`，Render 随仓库更新重新部署。两个公开来源均无需 API Key，也都不提供服务保障；若页面故障或开奖公告延迟，网站会保留最近一次成功同步的数据。

2003—2012 年的记录来自原始历史工作簿，尚未逐期完成官方核验；2013 年起已与中国福利彩票官方数据核对。

历史数据和选号结果仅供研究；过去的表现不能预测未来开奖。

图表使用 Apache ECharts，支持悬停明细、区间缩放和累计/逐期视图切换。生成参考号码时，摇奖机动画展示已计算好的号码；支持跳过动画，并尊重系统减少动态效果设置。

## 走势与选号

“走势与选号”支持近30、50、100期与截止期筛选，展示红球三区、蓝球连线、遗漏、和值、跨度、区间比与奇偶比；底部统计出现次数、当前遗漏、最大遗漏和最大连出。

可直接编辑多行红蓝球、随机生成单注、复制号码，并将当前行带入固定号码历史回测。选号草稿仅保存在当前浏览器，不会跨设备同步。统计与走势不代表未来中奖概率。

新增 Vue 页面为 `src/components/TrendView.vue`，计算模块为 `src/trend.mjs`，样式为 `src/trend.css`。`npm test` 同时运行原有计算验证和走势图验证。部署仍使用仓库根目录构建、发布 `dist/`，无需更改 Render 配置。

本地归档目录 `.local-archive/` 和依赖目录 `node_modules/` 不属于发布内容。

## 热号约束6+1
随机6红1蓝：加权热号前10取2–3个，上期重号1–2个，三区比例不固定。近3期出现次数之和为r时，组合接受权重为1/(1+r)，不硬排除重号。蓝球随机模式以各50%概率选前6内或外，再在组内等概率抽1个；选组概率不代表命中准确率。
默认每次生成和回测更换随机编号，回测取消重新随机后可固定编号复现。

## 同预算四方案对比
多注实验顶部提供固定每期10元/5注的四方案对比：随机不重复、热号约束随机、共用红球配不同蓝球、30个不同红球分为5注且蓝球不同。可设置总期数、2至100组随机样本、起始编号。按时间前80%观察、后20%验证，规则不在验证段调参；每期使用此前历史。支持取消计算和导出逐样本数据，报告中奖、回本、净额分布、最长未中奖和奖金缺失。历史验证不等同未知未来检验。

