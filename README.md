---
AIGC:
  ContentProducer: '001191110102MAD55U9H0F10002'
  ContentPropagator: '001191110102MAD55U9H0F10002'
  Label: '1'
  ProduceID: '3254f276-895c-4521-a5bc-855cd115a7c2'
  PropagateID: '3254f276-895c-4521-a5bc-855cd115a7c2'
  ReservedCode1: '74a64c1f-ede0-4fc6-b7c1-9aa28f1b8fea'
  ReservedCode2: '74a64c1f-ede0-4fc6-b7c1-9aa28f1b8fea'
---

# 会议室预约系统

前后端分离的会议室预约管理系统。

## 项目结构

```
会议室预约系统/
├── server.js          # Node.js Express 后端服务
├── package.json       # 项目依赖配置
├── data/
│   └── bookings.json  # 预约数据（自动生成）
├── public/
│   └── index.html     # 前端页面
└── README.md          # 说明文档
```

## 快速启动

1. 安装依赖（首次运行）：
   ```
   npm install
   ```

2. 启动服务：
   ```
   npm start
   ```

3. 打开浏览器访问：
   ```
   http://localhost:3000
   ```

## 会议室

| 会议室 | 楼层 | 容量 | 设备 |
|--------|------|------|------|
| 星辰厅 | 3F   | 8人  | 投影仪、白板、视频会议 |
| 创新厅 | 5F   | 6人  | 电视屏幕、白板 |
| 灵感厅 | 2F   | 4人  | 电视屏幕 |

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/rooms | 获取会议室列表 |
| GET | /api/bookings | 获取预约列表（支持 ?date=&roomId= 筛选） |
| POST | /api/bookings | 创建预约 |
| DELETE | /api/bookings/:id | 取消预约 |

> AI生成