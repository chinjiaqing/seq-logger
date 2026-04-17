"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  SeqLogger: () => SeqLogger,
  SeqLoggerCore: () => SeqLoggerCore,
  UniSeqLogger: () => UniSeqLogger
});
module.exports = __toCommonJS(index_exports);

// src/core/index.ts
var SeqLoggerCore = class {
  queue = [];
  timer = null;
  config;
  constructor(config) {
    this.config = {
      batchSize: 10,
      flushInterval: 5e3,
      apiKey: "",
      globalProperties: {},
      onEvent: () => {
      },
      // 默认空函数
      onEmit: () => {
      },
      // 默认空函数
      ...config
    };
  }
  async flush() {
    if (this.queue.length === 0) return;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    const eventsToSend = [...this.queue];
    this.queue = [];
    try {
      this.config.onEmit(eventsToSend);
    } catch (e) {
      console.error("[SeqCore] onEmit \u56DE\u8C03\u6267\u884C\u51FA\u9519:", e);
    }
    try {
      await this.config.adapter({
        url: `${this.config.url.replace(/\/$/, "")}/api/events/raw`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...this.config.apiKey ? { "X-Seq-ApiKey": this.config.apiKey } : {}
        },
        body: JSON.stringify({ Events: eventsToSend })
      });
    } catch (error) {
      console.error("[SeqCore] \u65E5\u5FD7\u4E0A\u62A5\u5931\u8D25:", error);
    }
  }
  log(level, messageTemplate, properties = {}) {
    const event = {
      Timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      Level: level,
      MessageTemplate: messageTemplate,
      Properties: {
        ...this.config.globalProperties,
        ...properties
      }
    };
    this.queue.push(event);
    try {
      this.config.onEvent(event);
    } catch (e) {
      console.error("[SeqCore] onEvent \u56DE\u8C03\u6267\u884C\u51FA\u9519:", e);
    }
    if (level === "Error" || level === "Fatal" || this.queue.length >= this.config.batchSize) {
      this.flush();
    } else if (!this.timer) {
      this.timer = setTimeout(() => this.flush(), this.config.flushInterval);
    }
  }
  // 快捷方法
  info(msg, props) {
    this.log("Information", msg, props);
  }
  error(msg, props) {
    this.log("Error", msg, props);
  }
  warn(msg, props) {
    this.log("Warning", msg, props);
  }
  forceFlush() {
    return this.flush();
  }
};

// src/adapter/fetch.adapter.ts
var fetchAdapter = async (options) => {
  const res = await fetch(options.url, {
    method: options.method,
    headers: options.headers,
    body: options.body
  });
  if (!res.ok) throw new Error(res.statusText);
  return res;
};
var SeqLogger = class extends SeqLoggerCore {
  constructor(config) {
    const finalConfig = {
      ...config,
      adapter: config.adapter || fetchAdapter
    };
    super(finalConfig);
  }
};

// src/adapter/uniapp.adapter.ts
var uniAdapter = async (options) => {
  return new Promise((resolve, reject) => {
    const uniObj = typeof uni !== "undefined" ? uni : globalThis.uni;
    if (!uniObj || !uniObj.request) {
      return reject(new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301 uni.request"));
    }
    uniObj.request({
      url: options.url,
      method: options.method,
      header: options.headers,
      data: options.body,
      success: (res) => resolve(res),
      fail: (err) => reject(err)
    });
  });
};
var UniSeqLogger = class extends SeqLoggerCore {
  constructor(config) {
    const finalConfig = {
      ...config,
      adapter: config.adapter || uniAdapter
    };
    super(finalConfig);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SeqLogger,
  SeqLoggerCore,
  UniSeqLogger
});
