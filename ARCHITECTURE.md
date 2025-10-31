# 架构说明 - Frontend-Only Application

## 项目架构

这是一个**纯前端应用**（Frontend-Only Application），设计用于连接到已经部署的外部后端API服务。

### 为什么是纯前端？

用户已经在另一个Replit账号部署了完整的后端服务，包括：
- 用户认证系统
- 市场数据API
- AI分析服务
- 订单管理系统
- API密钥管理
- WebSocket实时数据推送

本项目只需要提供**用户界面**，所有数据处理、业务逻辑和存储都由外部后端处理。

## 技术架构

### 前端（本项目）
```
Client (React + TypeScript)
├── Pages (UI Components)
├── API Client (fetch + axios)
├── State Management (React Query)
├── WebSocket Client (实时数据)
└── Authentication (JWT Token in localStorage)
```

### 后端（外部服务）
```
External Backend API
├── URL: https://642479cd-5595-471e-afc7-b1bb7f3317f6-00-1sh03m1merkx.janeway.replit.dev
├── WebSocket: wss://...replit.dev/ws
├── Authentication: JWT Token
├── Database: PostgreSQL (外部管理)
└── Business Logic: (外部管理)
```

## 数据流

1. **用户认证流程**
   ```
   User Input → Frontend Form → POST /api/login → Backend
   Backend → JWT Token → Frontend localStorage
   ```

2. **数据获取流程**
   ```
   Frontend (React Query) → GET /api/markets → External Backend
   External Backend → JSON Response → Frontend State
   Frontend → Render UI
   ```

3. **实时数据流程**
   ```
   Frontend → WebSocket Connection → External Backend
   External Backend → Price Updates → Frontend State Update
   Frontend → Re-render with new data
   ```

## 为什么不需要本地backend/routes.ts和storage.ts？

- ✅ **所有API端点**都由外部后端提供
- ✅ **数据持久化**在外部数据库中完成
- ✅ **业务逻辑**在外部后端执行
- ✅ **认证和授权**由外部后端管理

本项目的`server/routes.ts`和`server/storage.ts`**不需要实现**，因为：
1. 前端直接调用外部API（通过CORS）
2. 没有需要本地存储的数据
3. 没有需要本地处理的业务逻辑

## Schema设计

### 为什么使用Zod而不是Drizzle？

- **Drizzle ORM**: 用于数据库操作，需要本地数据库
- **Zod**: 用于运行时类型验证，适合纯前端

由于本项目：
- ❌ 没有本地数据库
- ❌ 不需要ORM
- ✅ 需要验证API响应
- ✅ 需要表单验证

因此使用**Zod schemas**在`shared/schema.ts`中定义所有数据模型，用于：
1. TypeScript类型定义
2. 表单验证（React Hook Form + Zod）
3. API响应验证
4. WebSocket消息验证

## 环境配置

需要配置的环境变量：

```bash
# 外部后端API地址
VITE_API_URL=https://642479cd-5595-471e-afc7-b1bb7f3317f6-00-1sh03m1merkx.janeway.replit.dev

# WebSocket地址
VITE_WS_URL=wss://642479cd-5595-471e-afc7-b1bb7f3317f6-00-1sh03m1merkx.janeway.replit.dev/ws
```

## 部署说明

### 前端部署（本项目）
```bash
npm run dev  # 开发模式
npm run build  # 生产构建
```

前端会编译为静态文件，可以部署到：
- Replit (当前环境)
- Vercel
- Netlify
- GitHub Pages
- 任何静态托管服务

### 后端（已部署）
后端已经在另一个Replit账号部署，无需重新部署。

## 优势

这种架构的优势：
1. **关注点分离**: 前端专注UI，后端专注业务逻辑
2. **独立部署**: 前后端可以独立更新和部署
3. **可扩展性**: 可以轻松添加移动端或其他前端
4. **安全性**: 敏感逻辑和数据在后端，前端只有展示层

## 总结

这是一个**现代化的前后端分离架构**：
- Frontend (本项目): React SPA
- Backend (外部): RESTful API + WebSocket
- Communication: HTTP/HTTPS + WebSocket
- Authentication: JWT Token

**本项目无需实现backend逻辑**，这是设计使然，不是缺陷。
