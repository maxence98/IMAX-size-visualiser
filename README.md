# 🎬 IMAX Size Visualizer | 全国 IMAX 银幕尺寸可视化对比
一个轻量级的 Web 工具，旨在通过直观的几何图形，帮助电影爱好者对比中国大陆各地区 IMAX 影院的实际银幕大小与画幅比例。

## ✨ 功能特性
- 直观对比：支持多选影院，通过 SVG 重叠渲染实现 1:1 比例尺寸对比。

- 视觉参照：内置 1.75m 人体剪影模型，真实还原银幕的震撼感。

- 快速检索：支持按城市、影院名称关键词实时筛选。

- 零成本部署：基于纯前端架构，数据本地化存储，响应极速。

## 📊 数据说明
本工具的核心数据来源于社区共建的公开资料：

- 数据源：[全国 IMAX 信息公共腾讯文档（由 IMAX 影迷群体自发维护）](https://docs.qq.com/sheet/DQ3FEUUZJdklNSWJP?tab=n3wvzh&_t=1773666429496&nlc=1)。

- 数据涵盖：影院名称、地理位置、银幕物理宽度（米）、物理高度（米）、放映系统类型等。

- 免责声明：数据由人工采集整理，可能存在一定的滞后性或误差。银幕尺寸仅供观影选座参考，具体请以影院官方公布为准。

## 🛠️ 技术栈
- 框架: Next.js (App Router)

- 样式: Tailwind CSS

- 数据解析: PapaParse (CSV Parser)

- 图标: Lucide React

## 🚀 快速启动
- 克隆仓库

```Bash
git clone https://github.com/your-username/imax-visualizer.git
cd imax-visualizer
```
- 安装依赖

```Bash
npm install
```
- 运行开发服务器

```Bash
npm run dev
```
在浏览器访问 http://localhost:3000 即可预览。

- 更新数据

只需将最新的腾讯文档导出为 imax_data.csv 并覆盖 public/imax_data.csv 即可完成数据更新。


## 🔭 后续开发计划
- 数据拓展到全国、世界
- 影院类型拓展到Dolby Cinema等其他类型影厅
- 增加地图
- 体验优化

## 🤝 贡献与反馈
如果你发现数据有误，或者有更好的可视化建议，欢迎提交 Pull Request 或开 Issue 讨论。

----
Made with ❤️ by Ethan