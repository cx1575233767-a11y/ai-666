# Crypto AI Trading Platform - Frontend

## 项目概述
这是一个加密货币AI交易平台的前端应用，连接到已部署的后端API服务。

## 技术栈
- **前端框架**: React + TypeScript
- **路由**: Wouter
- **UI组件**: Shadcn UI + Tailwind CSS
- **状态管理**: TanStack Query (React Query)
- **表单**: React Hook Form + Zod
- **构建工具**: Vite

## 后端API配置
- **生产环境API**: https://642479cd-5595-471e-afc7-b1bb7f3317f6-00-1sh03m1merkx.janeway.replit.dev
- **WebSocket地址**: wss://642479cd-5595-471e-afc7-b1bb7f3317f6-00-1sh03m1merkx.janeway.replit.dev/ws
- **认证方式**: JWT Token (存储在localStorage)

## 功能模块
1. **用户认证** (`/login`, `/register`)
   - 用户注册和登录
   - JWT Token管理

2. **仪表板** (`/`)
   - 显示TOP 10市场数据
   - 实时价格和24h涨跌幅

3. **市场列表** (`/markets`)
   - 浏览所有可交易的加密货币对
   - 搜索功能

4. **AI分析** (`/analysis`)
   - 基于机器学习的市场趋势分析
   - 显示买入/卖出/持有信号
   - 置信度和分析理由

5. **订单管理** (`/orders`)
   - 查看订单列表
   - 创建新订单
   - 订单状态跟踪

6. **API密钥管理** (`/keys`)
   - 添加交易所API密钥
   - 管理和删除密钥

7. **设置** (`/settings`)
   - 深色/浅色主题切换
   - 应用信息

## 环境变量配置
需要在Replit Secrets中配置以下环境变量：
- `VITE_API_URL`: 后端API地址
- `VITE_WS_URL`: WebSocket地址

或者创建 `.env` 文件（参考 `.env.example`）

## 项目结构
```
client/
├── src/
│   ├── components/
│   │   ├── ui/          # Shadcn UI组件
│   │   └── app-sidebar.tsx  # 侧边栏导航
│   ├── pages/
│   │   ├── dashboard.tsx    # 仪表板
│   │   ├── markets.tsx      # 市场列表
│   │   ├── analysis.tsx     # AI分析
│   │   ├── orders.tsx       # 订单管理
│   │   ├── keys.tsx         # API密钥
│   │   ├── settings.tsx     # 设置
│   │   ├── login.tsx        # 登录
│   │   └── register.tsx     # 注册
│   ├── lib/
│   │   └── queryClient.ts   # React Query配置
│   └── App.tsx              # 主应用组件
shared/
└── schema.ts               # 共享数据模型和验证
```

## 开发说明
- 前端使用内存存储localStorage管理JWT Token
- 所有需要认证的请求都在Header中添加 `Authorization: Bearer <token>`
- 使用TanStack Query进行数据获取和缓存
- 遵循design_guidelines.md中的设计规范

## 最近更改
- 2025-10-31: 初始化前端项目，创建所有核心功能模块
- 配置连接到已部署的后端API
- 实现用户认证、市场数据、AI分析、订单和密钥管理功能
