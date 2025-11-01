# Crypto AI Trading Platform - 前端应用

> 专业的加密货币AI交易平台前端，连接到已部署的后端API服务

## 🚀 快速开始

### 1. 配置环境变量

在 Vercel / Replit / 本地 `.env` 中至少配置以下变量：

```
VITE_API_BASE_URL=https://site-coinpilot-houduan-sbswblkr6mj8.code.run
VITE_API_URL=https://site-coinpilot-houduan-sbswblkr6mj8.code.run  # 可选：兼容旧版本
VITE_WS_URL=wss://site-coinpilot-houduan-sbswblkr6mj8.code.run/ws
```

**或者**，复制 `.env.example` 为 `.env` 并填入配置：
```bash
cp .env.example .env
```

### 2. 启动应用

点击Replit顶部的 "Run" 按钮，或者在终端运行：
```bash
npm run dev
```

应用将在 `http://0.0.0.0:5000` 启动

### 3. 首次使用

1. 访问应用后会自动跳转到登录页面
2. 点击"立即注册"创建新账户
3. 登录后即可访问所有功能

## 📋 功能特性

### ✅ 已实现功能

| 功能模块 | 说明 | 路由 |
|---------|------|------|
| 用户认证 | 注册、登录、JWT Token管理 | `/login`, `/register` |
| 市场概览 | 实时显示TOP 10加密货币价格和涨跌幅 | `/` |
| 市场列表 | 浏览所有可交易的交易对，支持搜索 | `/markets` |
| AI智能分析 | 基于机器学习的趋势分析，提供交易信号 | `/analysis` |
| 订单管理 | 创建、查看和管理交易订单 | `/orders` |
| API密钥管理 | 添加和管理交易所API密钥 | `/keys` |
| 设置 | 主题切换（深色/浅色模式） | `/settings` |

### 🔐 认证机制

- 使用JWT Token进行身份验证
- Token存储在localStorage中
- Token有效期：7天
- 所有需要认证的请求都会自动添加 `Authorization: Bearer <token>` Header

### 🌐 后端API集成

应用默认连接到以下后端服务（可通过环境变量覆盖）：

- **API基础地址**: `https://site-coinpilot-houduan-sbswblkr6mj8.code.run`
- **WebSocket**: `wss://site-coinpilot-houduan-sbswblkr6mj8.code.run/ws`

支持的API端点：
- `GET /api/markets/top` - 获取TOP市场数据
- `GET /api/symbols` - 获取交易对列表
- `GET /api/ohlcv` - 获取K线数据
- `POST /api/register` - 用户注册
- `POST /api/login` - 用户登录
- `POST /api/analysis` - AI分析（需认证）
- `GET /api/orders` - 查询订单（需认证）
- `POST /api/orders` - 创建订单（需认证）
- `GET /api/exchange-keys` - 查询API密钥（需认证）
- `POST /api/exchange-keys` - 添加API密钥（需认证）
- `DELETE /api/exchange-keys/:id` - 删除API密钥（需认证）

## 🎨 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite
- **路由**: Wouter
- **UI组件库**: Shadcn UI
- **样式**: Tailwind CSS
- **状态管理**: TanStack Query (React Query v5)
- **表单处理**: React Hook Form
- **数据验证**: Zod
- **图标**: Lucide React

## 📁 项目结构

```
crypto-ai-trading-frontend/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # Shadcn UI组件
│   │   │   └── app-sidebar.tsx  # 侧边栏导航
│   │   ├── pages/
│   │   │   ├── dashboard.tsx    # 仪表板
│   │   │   ├── markets.tsx      # 市场列表
│   │   │   ├── analysis.tsx     # AI分析
│   │   │   ├── orders.tsx       # 订单管理
│   │   │   ├── keys.tsx         # API密钥管理
│   │   │   ├── settings.tsx     # 设置
│   │   │   ├── login.tsx        # 登录
│   │   │   ├── register.tsx     # 注册
│   │   │   └── not-found.tsx    # 404页面
│   │   ├── lib/
│   │   │   └── queryClient.ts   # React Query配置
│   │   ├── hooks/
│   │   │   └── use-toast.ts     # Toast通知Hook
│   │   ├── App.tsx              # 主应用组件
│   │   ├── main.tsx             # 应用入口
│   │   └── index.css            # 全局样式
│   └── index.html               # HTML模板
├── shared/
│   └── schema.ts                # 共享数据模型和验证
├── design_guidelines.md          # 设计规范
├── .env.example                 # 环境变量示例
└── README.md                    # 项目文档
```

## 🎯 使用指南

### 市场数据查看
1. 登录后默认进入仪表板
2. 查看TOP 10加密货币的实时价格
3. 点击"市场"查看所有可交易对
4. 使用搜索功能快速找到目标交易对

### AI智能分析
1. 导航到"AI分析"页面
2. 选择交易所、交易对和时间周期
3. 点击"开始分析"
4. 查看AI生成的交易信号（买入/卖出/持有）
5. 参考置信度和分析理由做出决策

### 订单管理
1. 在"API密钥"页面先添加交易所API密钥
2. 导航到"订单"页面
3. 点击"创建订单"
4. 填写交易对、方向、数量等信息
5. 可选设置止盈和止损价格
6. 选择要使用的API密钥
7. 提交订单

### 深色模式
- 点击右上角的月亮/太阳图标切换主题
- 也可以在"设置"页面切换
- 主题设置会自动保存

## 🛠 开发说明

### 本地开发
```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

### 环境变量
- `VITE_API_BASE_URL`：后端 API 基础地址（推荐）
- `VITE_API_URL`：可选，兼容旧配置；若同时存在优先使用 `VITE_API_BASE_URL`
- `VITE_WS_URL`：WebSocket 连接地址；未配置时会基于 API 地址自动推导

### 代码规范
- 遵循 `design_guidelines.md` 中的设计规范
- 使用TypeScript进行类型安全
- 所有交互元素都添加了 `data-testid` 属性以便测试
- 使用Zod进行数据验证
- 使用React Query进行数据获取和缓存

## 🔧 故障排除

### 无法连接后端
1. 检查环境变量是否正确配置
2. 确认后端服务是否正常运行
3. 查看浏览器控制台的错误信息

### 登录后立即退出
1. 检查后端返回的JWT Token格式
2. 清除浏览器localStorage重试
3. 确认Token有效期未过期

### 页面样式异常
1. 清除浏览器缓存
2. 确认Tailwind CSS已正确加载
3. 检查是否有CSS冲突

## 📝 更新日志

### v1.0.0 (2025-10-31)
- ✨ 初始版本发布
- ✅ 实现用户认证系统
- ✅ 集成市场数据展示
- ✅ 添加AI智能分析功能
- ✅ 完成订单管理模块
- ✅ 实现API密钥管理
- ✅ 支持深色/浅色主题切换
- ✅ 连接到已部署的后端API

## ✅ 本地自测步骤

1. `npm install`
2. `npm run check`
3. `npm run build`
4. （可选）`npm run dev` 并访问 `http://localhost:5173`

> 提示：当前示例后端域名 `site-coinpilot-houduan-sbswblkr6mj8.code.run` 暂不可解析，如需完整联通请替换为可访问的后端地址。

## 📸 截图（位于 `docs/screenshots/`）

- Dashboard：`dashboard.png`
- Markets：`markets.png`
- AI 预测：`ai-predict.png`
- History：`history.png`
- Settings：`settings.png`
- WebSocket 日志：`ws-log.png`

## 📄 许可证

MIT License

## 🙋 支持

如有问题或建议，请联系开发团队。
