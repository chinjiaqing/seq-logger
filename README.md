# 📊 Seq Logger

[![npm version](https://img.shields.io/npm/v/seq-logger.svg?style=flat-square)](https://www.npmjs.com/package/seq-logger)
[![license](https://img.shields.io/npm/l/seq-logger.svg?style=flat-square)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0+-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)

> 🚀 一个轻量级、跨平台的 Seq 日志库，支持批量发送与自定义网络适配器

[English](./README.en.md) | 简体中文

---

## ✨ 特性

- 🪶 **轻量无依赖** - 核心代码零依赖，体积小，加载快
- 🌐 **跨平台支持** - 内置浏览器 Fetch 和 UniApp 适配器
- 📦 **批量发送** - 智能批量处理，减少网络请求
- ⚡ **自动刷新** - 支持定时刷新和手动刷新
- 🔧 **高度可扩展** - 自定义网络适配器，适配任意环境
- 📝 **TypeScript** - 完整类型支持，开发体验友好
- 🎯 **日志级别** - 支持 Verbose、Debug、Information、Warning、Error、Fatal

---

## 📦 安装

```bash
# npm
npm install seq-logger

# yarn
yarn add seq-logger

# pnpm
pnpm add seq-logger
```

---

## 🚀 快速开始

### 浏览器环境

```typescript
import { SeqLogger } from 'seq-logger';

const logger = new SeqLogger({
  url: 'http://localhost:5341',  // Seq 服务器地址
  apiKey: 'your-api-key',         // 可选：API 密钥
});

// 记录日志
logger.info('用户登录成功', { userId: 123, username: '张三' });
logger.error('请求失败', { url: '/api/user', status: 500 });
```

### UniApp 环境

```typescript
import { UniSeqLogger } from 'seq-logger';

const logger = new UniSeqLogger({
  url: 'http://localhost:5341',
  apiKey: 'your-api-key',
});

logger.info('页面加载完成', { page: 'home' });
```

---

## ⚙️ 配置选项

```typescript
interface LoggerConfig {
  /** Seq 服务器地址 */
  url: string;
  
  /** API 密钥（可选） */
  apiKey?: string;
  
  /** 批量发送阈值，达到此数量立即发送（默认：10） */
  batchSize?: number;
  
  /** 定时刷新间隔，单位毫秒（默认：5000） */
  flushInterval?: number;
  
  /** 全局属性，所有日志都会携带 */
  globalProperties?: Record<string, any>;
  
  /** 网络适配器（可选，默认根据环境自动选择） */
  adapter?: NetworkAdapter;
  
  /** 日志被添加到队列时的回调 */
  onEvent?: (event: SeqEvent) => void;
  
  /** 日志被发送时的回调 */
  onEmit?: (events: SeqEvent[]) => void;
}
```

---

## 📖 使用示例

### 基础用法

```typescript
import { SeqLogger } from 'seq-logger';

const logger = new SeqLogger({
  url: 'http://localhost:5341',
  globalProperties: {
    appVersion: '1.0.0',
    environment: 'production'
  }
});

// 不同级别的日志
logger.verbose('详细日志');
logger.debug('调试信息');
logger.info('普通信息', { action: 'click', target: 'button' });
logger.warn('警告信息');
logger.error('错误信息', { error: 'Network timeout' });
logger.fatal('致命错误');
```

### 完整配置示例

```typescript
import { SeqLogger } from 'seq-logger';

const logger = new SeqLogger({
  url: 'http://your-seq-server:5341',
  apiKey: 'your-secret-api-key',
  batchSize: 20,           // 达到 20 条立即发送
  flushInterval: 3000,     // 每 3 秒刷新一次
  globalProperties: {
    appName: 'MyApp',
    version: '2.0.0',
    platform: 'web'
  },
  onEvent: (event) => {
    console.log('日志已添加:', event);
  },
  onEmit: (events) => {
    console.log(`发送 ${events.length} 条日志到服务器`);
  }
});
```

### 手动刷新

```typescript
// 在应用退出或页面卸载时，手动刷新确保日志发送
window.addEventListener('beforeunload', () => {
  logger.forceFlush();
});
```

---

## 🔌 自定义适配器

你可以为特殊环境创建自定义网络适配器：

```typescript
import { SeqLoggerCore, type NetworkAdapter } from 'seq-logger';

// 创建自定义适配器
const customAdapter: NetworkAdapter = async (options) => {
  // 使用 axios、wx.request 或其他 HTTP 客户端
  return await myHttpClient.request({
    url: options.url,
    method: options.method,
    headers: options.headers,
    data: options.body
  });
};

// 使用自定义适配器
class MyLogger extends SeqLoggerCore {
  constructor(config) {
    super({ ...config, adapter: customAdapter });
  }
}

const logger = new MyLogger({ url: 'http://localhost:5341' });
```

### 微信小程序适配器示例

```typescript
const wxAdapter: NetworkAdapter = async (options) => {
  return new Promise((resolve, reject) => {
    wx.request({
      url: options.url,
      method: options.method,
      header: options.headers,
      data: options.body,
      success: resolve,
      fail: reject
    });
  });
};
```

---

## 🏗️ 架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                        应用层                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │ 浏览器应用  │  │   UniApp    │  │     其他平台        │ │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘ │
└─────────┼────────────────┼────────────────────┼────────────┘
          │                │                    │
          ▼                ▼                    ▼
┌─────────────────────────────────────────────────────────────┐
│                      适配器层                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │FetchAdapter │  │ UniAdapter  │  │    自定义适配器      │ │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘ │
└─────────┼────────────────┼────────────────────┼────────────┘
          │                │                    │
          └────────────────┴────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                      核心层                                  │
│                    SeqLoggerCore                             │
│  ┌─────────┐  ┌───────────┐  ┌──────────┐  ┌──────────────┐ │
│  │日志队列  │  │批量处理器  │  │定时刷新器 │  │  Seq 服务器  │ │
│  └─────────┘  └───────────┘  └──────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## 📋 日志级别

| 级别 | 描述 | 触发立即发送 |
|------|------|-------------|
| `Verbose` | 最详细的日志 | ❌ |
| `Debug` | 调试信息 | ❌ |
| `Information` | 普通信息 | ❌ |
| `Warning` | 警告信息 | ❌ |
| `Error` | 错误信息 | ✅ |
| `Fatal` | 致命错误 | ✅ |

> 💡 **提示**: Error 和 Fatal 级别的日志会立即触发发送，不受 `batchSize` 限制

---

## 🔒 安全性建议

1. **API 密钥保护**
   - 不要在客户端代码中硬编码 API 密钥
   - 建议通过服务端动态获取或使用环境变量

2. **HTTPS 传输**
   - 生产环境务必使用 HTTPS 连接 Seq 服务器

3. **敏感信息过滤**
   - 避免在日志中记录密码、Token 等敏感信息
   - 可使用全局属性添加脱敏处理

---

## ⚠️ 注意事项

1. **批量发送机制**
   - 日志默认先进入队列，达到 `batchSize` 或 `flushInterval` 时才发送
   - 页面刷新前建议调用 `forceFlush()` 确保日志不丢失

2. **网络错误处理**
   - 发送失败时日志不会重试，错误信息会输出到控制台
   - 如需重试机制，可在自定义适配器中实现

3. **内存管理**
   - 长时间运行的应用建议适当降低 `batchSize`，避免内存占用过高

4. **UniApp 兼容性**
   - 自动检测 `uni` 全局对象，支持 Vue2/Vue3 版本

---

## 📝 更新日志

### v1.0.0
- 🎉 初始版本发布
- 支持浏览器和 UniApp 环境
- 实现批量发送和定时刷新
- 提供完整的 TypeScript 类型支持

---

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建你的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

---

## 📄 许可证

[ISC](LICENSE) © [chinjiaqing](https://github.com/chinjiaqing)

---

## 🔗 相关链接

- [Seq 官方网站](https://datalust.co/seq)
- [Seq HTTP API 文档](https://docs.datalust.co/docs/posting-raw-events)
- [GitHub 仓库](https://github.com/chinjiaqing/seq-logger)

---

<div align="center">

**如果这个项目对你有帮助，请给个 ⭐ Star 支持一下！**

</div>
