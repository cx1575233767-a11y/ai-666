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
- **图表**: TradingView Lightweight Charts
- **国际化**: i18next + react-i18next
- **认证**: JWT Token + OAuth 2.0

## 后端API配置
- **生产环境API**: https://642479cd-5595-471e-afc7-b1bb7f3317f6-00-1sh03m1merkx.janeway.replit.dev
- **WebSocket地址**: wss://642479cd-5595-471e-afc7-b1bb7f3317f6-00-1sh03m1merkx.janeway.replit.dev/ws
- **认证方式**: JWT Token (存储在localStorage)

## 功能模块
1. **用户认证** (`/login`, `/register`, `/auth/callback`)
   - 用户注册和登录
   - OAuth登录（Google、QQ）
   - JWT Token管理（存储在localStorage）
   - 安全的token处理（callback页面使用history.replaceState防止泄露）

2. **仪表板** (`/`) - ✨ 新设计
   - 用户收益视图：总资产、总收益、胜率、最大回撤
   - 币种选择器（USDT/BTC/ETH）
   - 持仓摘要表格（交易对/数量/均价/现价/盈亏）
   - 空状态处理

3. **市场列表** (`/markets`)
   - 浏览所有可交易的加密货币对
   - 搜索功能

4. **AI分析** (`/analysis`) - 🔒 PRO会员
   - 基于机器学习的市场趋势分析
   - 显示买入/卖出/持有信号
   - 置信度和分析理由
   - TradingView K线图集成

5. **历史分析** (`/analysis/history`) - 🔒 PRO会员
   - 查看历史分析记录
   - 分析详情查看

6. **AI策略** (`/strategies`) - 🔒 PRO会员
   - 预设AI交易策略
   - 策略详情和运行

7. **订单管理** (`/orders`)
   - 查看订单列表
   - 创建新订单
   - 订单状态跟踪

8. **API密钥管理** (`/keys`)
   - 添加交易所API密钥
   - 管理和删除密钥

9. **设置** (`/settings`)
   - 深色/浅色主题切换
   - 语言切换（中文简体/繁体/English）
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
│   │   ├── ui/                # Shadcn UI组件
│   │   ├── app-sidebar.tsx    # 侧边栏导航（i18n支持）
│   │   ├── TradingViewChart.tsx  # K线图组件
│   │   ├── UpgradeDialog.tsx  # 会员升级弹窗
│   │   ├── LanguageSwitcher.tsx  # 语言切换器
│   │   └── BrandHero.tsx      # 登录页品牌展示
│   ├── pages/
│   │   ├── dashboard.tsx      # 仪表板（用户收益视图）
│   │   ├── markets.tsx        # 市场列表
│   │   ├── analysis.tsx       # AI分析
│   │   ├── orders.tsx         # 订单管理
│   │   ├── keys.tsx           # API密钥
│   │   ├── settings.tsx       # 设置
│   │   ├── login.tsx          # 登录（OAuth支持）
│   │   ├── register.tsx       # 注册
│   │   └── auth-callback.tsx  # OAuth回调
│   ├── contexts/
│   │   └── AuthContext.tsx    # 认证和会员权限上下文
│   ├── i18n/
│   │   ├── config.ts          # i18next配置
│   │   └── locales/           # 翻译文件
│   │       ├── zh-CN.json
│   │       ├── zh-TW.json
│   │       └── en.json
│   ├── lib/
│   │   └── queryClient.ts     # React Query配置
│   └── App.tsx                # 主应用组件
shared/
└── schema.ts                  # 共享数据模型和验证
```

## 开发说明
- 前端使用内存存储localStorage管理JWT Token
- 所有需要认证的请求都在Header中添加 `Authorization: Bearer <token>`
- 使用TanStack Query进行数据获取和缓存
- 遵循design_guidelines.md中的设计规范

## WebSocket实时更新
- **稳定的WebSocket客户端**: 使用refs存储回调函数，避免reconnection loop
- **实时价格更新**: Dashboard显示实时市场数据
- **优雅降级**: WebSocket断开时自动fallback到polling
- **连接状态指示器**: 实时显示WebSocket连接状态

## 架构特点
- **Frontend-Only设计**: 纯前端应用，所有业务逻辑在外部后端
- **使用Zod验证**: 适合frontend-only架构，不需要Drizzle ORM
- **无本地数据库**: 所有数据通过API从远程后端获取
- **详细文档**: 参见ARCHITECTURE.md了解设计决策

## 最近更改
- 2025-11-01: ✅ 综合升级项目进行中（6/12任务完成，50%进度）
  - **已完成**: i18n多语言、会员系统、OAuth登录、Dashboard重构、K线图组件
  - **进行中**: 分析页面重构、历史分析页面、AI策略页面、UX完善、综合测试
  - **核心功能**:
    * 多语言系统（zh-CN/zh-TW/en）使用i18next
    * 会员权限系统（FREE/PRO/VIP）带升级弹窗和权限门禁
    * OAuth登录（Google/QQ）带安全token处理
    * Dashboard重构为用户收益视图（总资产/收益/胜率/回撤/持仓）
    * TradingView K线图组件（技术指标/AI信号标记/实时更新）

- 2025-10-31: ✅ MVP功能完成，通过Architect审查
  - 初始化前端项目，创建所有核心功能模块
  - 配置连接到已部署的后端API
  - 实现用户认证、市场数据、AI分析、订单和密钥管理功能
  - 修复WebSocket稳定性问题（使用callback refs）
  - 完善文档（README.md, ARCHITECTURE.md）
  - 所有功能经过测试和验证

- 2025-10-31: ✅ UI优化与Bug修复
  - 修复登录注册失败问题（创建.env文件，改进错误处理）
  - 增强Dashboard视觉效果：
    * 价格实时变化闪烁动画
    * 涨跌渐变色badge（绿色/红色渐变）
    * 卡片边框颜色根据涨跌动态变化
    * 连接状态显示优化（发光边框效果）
  - 优化AI分析页面：
    * 渐变色标题和图标
    * 信号badge使用渐变色设计
    * 置信度进度条颜色分级
    * 目标价格和止损价格使用彩色卡片
    * 整体科技感和专业度大幅提升

- 2025-10-31: ✅ 重新设计登录/注册页面为高端金融级深色UI
  - **全局深色主题**：
    * 深色渐变背景（from-[#0B0E11] to-[#0A0C10]）
    * 微妙网格纹理叠加层
    * 所有CSS变量默认为深色主题
  - **玻璃态设计**：
    * 登录/注册卡片使用backdrop-blur-xl效果
    * 半透明白色背景（bg-white/5）
    * 白色边框（border-white/10）
  - **响应式布局**：
    * 桌面端：左侧品牌Hero + 右侧认证卡片
    * 移动端：垂直堆叠，认证卡片优先
  - **品牌Hero区域**：
    * 大标题"多币种 AI 量化交易平台"（渐变文字）
    * 三个特性卡片（AI策略、智能风控、多交易所）
    * 实时行情Ticker（BTC/ETH/BNB，带API容错处理）
    * 支持的交易所Logo展示
    * 风险提示
  - **高级交互**：
    * 青色(#00FFA3)focus ring
    * 渐变主按钮（from-[#00FFA3] to-[#00CC88]）
    * Enter键提交表单
    * 记住我复选框
    * 忘记密码链接
  - **新增组件**：
    * BrandHero.tsx - 品牌展示组件
    * FeatureItem.tsx - 特性卡片组件
    * Ticker.tsx - 实时行情组件（带API容错）

- 2025-10-31: ✅ 修复Markets页面runtime error
  - **问题**: 点击Markets页面出现`symbols?.filter is not a function`错误
  - **根本原因**: API `/api/symbols?exchange=okx` 返回 `{symbols: [...]}` 对象而非数组
  - **解决方案**:
    * 从API响应中正确提取 `data.symbols` 字段
    * 将字符串数组转换为Symbol对象（包含symbol, baseAsset, quoteAsset）
    * 添加默认值 `symbols = []` 防止undefined
    * 添加完整的error状态UI
    * 移除不必要的optional chaining
  - **测试验证**:
    * Markets页面成功显示10个交易对（BTC/USDT, ETH/USDT等）
    * 搜索功能正常工作
    * 无runtime errors
    * 通过Architect审查

## 生产就绪
- ✅ 所有MVP功能已实现
- ✅ WebSocket实时更新稳定
- ✅ Dark mode完整支持
- ✅ 响应式设计
- ✅ 错误处理和加载状态
- ✅ 完整文档和代码注释
