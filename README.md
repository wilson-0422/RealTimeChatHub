# RealTimeChatHub - 实时聊天平台

## 项目简介

RealTimeChatHub 是一个基于 Node.js + Express + Socket.io + React + SQLite 构建的实时聊天平台。支持公共/私密聊天房间、文件分享、用户在线状态、消息历史等功能。

## 技术栈

| 层级 | 技术 |
|------|------|
| 后端框架 | Express.js |
| 实时通信 | Socket.io |
| 前端框架 | React 18 (CDN UMD) |
| 数据库 | SQLite (better-sqlite3) |
| 认证 | JWT + bcryptjs |
| 文件上传 | multer |

## 项目结构

```
RealTimeChatHub/
├── Dockerfile
└── repo/
    ├── server.js                  # 主入口
    ├── package.json
    ├── seed.js                    # 种子数据
    ├── config/
    │   └── database.js            # 数据库配置与初始化
    ├── models/
    │   ├── User.js                # 用户模型
    │   ├── Room.js                # 房间模型
    │   ├── Message.js             # 消息模型
    │   └── FileAttachment.js      # 文件附件模型
    ├── services/
    │   ├── authService.js         # 认证服务
    │   ├── roomService.js         # 房间服务
    │   ├── messageService.js      # 消息服务
    │   └── userService.js         # 用户服务
    ├── controllers/
    │   ├── authController.js      # 认证控制器
    │   ├── roomController.js      # 房间控制器
    │   ├── messageController.js   # 消息控制器
    │   ├── userController.js      # 用户控制器
    │   └── fileController.js      # 文件控制器
    ├── routes/
    │   ├── authRoutes.js          # 认证路由
    │   ├── roomRoutes.js          # 房间路由
    │   ├── messageRoutes.js       # 消息路由
    │   ├── userRoutes.js          # 用户路由
    │   └── fileRoutes.js          # 文件路由
    ├── middleware/
    │   ├── auth.js                # 认证中间件
    │   ├── errorHandler.js        # 错误处理中间件
    │   └── upload.js              # 文件上传中间件
    ├── socket/
    │   ├── chatHandler.js         # 聊天事件处理
    │   └── presenceHandler.js     # 在线状态处理
    ├── public/
    │   ├── index.html             # 登录/注册页
    │   ├── chat.html              # 聊天主界面
    │   ├── css/
    │   │   ├── style.css          # 登录页样式
    │   │   └── chat.css           # 聊天页样式
    │   └── js/
    │       ├── api.js             # API 请求封装
    │       ├── socket.js          # Socket.io 客户端封装
    │       ├── app.js             # 聊天应用入口
    │       └── components/
    │           ├── LoginForm.js   # 登录注册表单
    │           ├── ChatRoom.js    # 聊天室主组件
    │           ├── MessageList.js # 消息列表
    │           ├── MessageInput.js# 消息输入
    │           ├── UserList.js    # 在线用户列表
    │           ├── RoomList.js    # 房间列表
    │           └── FileUpload.js  # 文件上传
    └── uploads/                   # 文件上传目录
```

## 快速开始

### 环境要求

- Node.js 18+
- npm 9+

### 安装与运行

```bash
cd repo
npm install
npm run seed    # 初始化数据库和种子数据
npm start       # 启动服务器 (默认端口 3000)
```

### 访问地址

打开浏览器访问 `http://localhost:3000`

### 默认账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |
| 普通用户 | alice | 123456 |
| 普通用户 | bob | 123456 |
| 普通用户 | charlie | 123456 |
| 普通用户 | diana | 123456 |

## API 接口

### 认证

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/me | 获取当前用户信息 |

### 房间

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/rooms | 获取所有房间 |
| GET | /api/rooms/public | 获取公共房间 |
| GET | /api/rooms/mine | 获取我的房间 |
| POST | /api/rooms | 创建房间 |
| POST | /api/rooms/:id/join | 加入房间 |
| POST | /api/rooms/:id/leave | 退出房间 |
| GET | /api/rooms/:id/members | 房间成员列表 |
| DELETE | /api/rooms/:id | 删除房间 |

### 消息

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/:roomId/messages | 获取房间消息 |
| POST | /api/:roomId/messages | 发送消息 |

### 文件

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/files/upload | 上传文件 |
| GET | /api/files/download/:filename | 下载文件 |

### 用户

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/users | 获取所有用户 |
| GET | /api/users/search?q= | 搜索用户 |
| GET | /api/users/:id | 获取用户详情 |
| PUT | /api/users/profile | 更新个人资料 |

## Socket.io 事件

| 事件 | 方向 | 说明 |
|------|------|------|
| join_room | 客户端→服务端 | 加入房间 |
| leave_room | 客户端→服务端 | 离开房间 |
| send_message | 客户端→服务端 | 发送消息 |
| typing_start/stop | 客户端→服务端 | 输入状态 |
| new_message | 服务端→客户端 | 新消息通知 |
| room_members | 服务端→客户端 | 房间成员更新 |
| user_joined/left | 服务端→客户端 | 用户进出通知 |
| user_online/offline | 服务端→客户端 | 在线状态变更 |

## 功能特性

- 🔐 JWT 认证与用户注册/登录
- 💬 实时消息收发（基于 Socket.io）
- 🏠 公共房间与私密房间
- 📎 文件上传与分享
- 🟢 用户在线状态实时显示
- 💾 消息历史持久化存储
- ⌨️ 输入状态提示（正在输入...）
- 📱 响应式设计，适配移动端

## Docker 部署

```bash
docker build -t realtime-chat-hub .
docker run -p 3000:3000 realtime-chat-hub
```

## 许可证

MIT