# 省广星芒系统 (GIMCStarLightSystem)

## 1. 项目概述

省广星芒系统是一个功能强大的网红（影响者）数据管理与智能分析平台。该系统旨在帮助用户抓取、整合、分析来自多个社交媒体平台（如抖音、小红书、Bilibili等）的网红数据，并提供丰富的指标和分析工具，以支持网红营销、竞品分析和商业决策。

项目采用现代化的前后端分离架构，包含一个基于 NestJS 的后端服务和一个基于 Vue 3 的前端管理后台。

## 2. 架构概览

- **前端 (gimcstar-light-system_vue-main)**: 一个功能丰富的单页应用 (SPA)，提供了数据可视化、网红管理、用户权限控制等界面。它基于 Vben Admin 模板构建，保证了高质量的用户体验和开发效率。
- **后端 (gimcstar-light-system_node)**: 一个基于 NestJS 的高效、可扩展的 Node.js 应用程序。它负责处理所有业务逻辑，包括 API 服务、数据抓取与处理、数据库交互以及用户认证和授权。
- **数据库**: 系统设计上同时支持 PostgreSQL 和 MySQL，并利用 PostgreSQL 的高级特性（如 JSONB、全文搜索）来存储和查询复杂的网红数据。数据库模式设计支持 SCD Type 2，以跟踪网红数据的历史变化。
- **数据管道**: 包含一个用于从外部来源（如第三方API、爬虫）摄取原始数据的数据管道，并通过结构化处理存入核心数据库。

## 3. 技术栈

### 3.1. 后端

- **框架**: NestJS
- **语言**: TypeScript
- **数据库 ORM**: TypeORM
- **数据库**: PostgreSQL, MySQL
- **认证**: Passport.js (JWT, Local)
- **API 文档**: Swagger (OpenAPI)
- **缓存**: Redis
- **日志**: Winston

### 3.2. 前端

- **框架**: Vue 3
- **构建工具**: Vite
- **语言**: TypeScript
- **UI 框架**: Element Plus (基于 Vben Admin)
- **状态管理**: Pinia
- **路由**: Vue Router
- **包管理器**: pnpm (使用 workspace)
- **Monorepo 工具**: Turborepo

## 4. 项目结构

```
gimcstar/
├── gimcstar-light-system_node/   # 后端 NestJS 项目
│   ├── src/                      # 源代码
│   │   ├── auth/                 # 认证与授权
│   │   ├── users/                # 用户管理
│   │   ├── roles/                # 角色管理
│   │   ├── influencer/           # 网红核心逻辑
│   │   ├── crawl-task/           # 爬虫任务管理
│   │   └── database/             # 数据库实体、迁移和种子
│   ├── DBcsv/                    # 数据库初始化脚本和CSV数据
│   └── package.json              # 后端依赖
│
└── gimcstar-light-system_vue-main/ # 前端 Vue 项目 (Monorepo)
    ├── apps/
    │   └── web-ele/              # 基于 Element Plus 的主应用
    │       ├── src/
    │       │   ├── api/          # API 请求
    │       │   ├── router/       # 路由配置
    │       │   ├── store/        # Pinia 状态管理
    │       │   └── views/        # 页面组件
    │       └── package.json
    ├── packages/                 # 共享的包和工具
    └── package.json              # 前端根依赖
```

## 5. 核心功能

- **统一的网红数据视图**: 整合来自不同平台的网红数据，提供一个全面、统一的网红画像。
- **多维度数据分析**: 提供粉丝增长、互动率、视频表现、电商转化等多种指标，帮助用户深入分析网红价值。
- **灵活的标签体系**: 支持自定义标签和多平台标签体系，方便对网红进行分类和筛选。
- **数据采集与处理**: 内置数据采集模块，可以从不同来源获取原始数据，并进行清洗和结构化处理。
- **RBAC 权限管理**: 基于角色和权限的访问控制系统，确保不同用户只能访问其授权的资源。
- **任务调度**: 支持创建和管理数据抓取、同步等后台任务。

## 6. 如何开始

### 6.1. 环境要求

- Node.js >= 20.10.0
- pnpm >= 9.12.0
- PostgreSQL (推荐) 或 MySQL
- Redis

### 6.2. 后端启动

1.  进入 `gimcstar-light-system_node` 目录。
2.  复制 `.env.example` 为 `.env` 并配置数据库和 Redis 连接信息。
3.  安装依赖: `npm install`
4.  运行数据库初始化脚本: `npm run pgsql:reset` (这将重置数据库并导入初始数据)
5.  启动开发服务器: `npm run start:dev`

### 6.3. 前端启动

1.  进入 `gimcstar-light-system_vue-main` 目录。
2.  安装依赖: `pnpm install`
3.  启动开发服务器: `pnpm dev`

---
*该文档由 AI 编程助手基于项目代码结构自动生成。*