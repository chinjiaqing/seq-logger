/**
 * 日志类型定义
 */
export type LogLevel = 'Verbose' | 'Debug' | 'Information' | 'Warning' | 'Error' | 'Fatal';

export interface SeqEvent {
    Timestamp: string;
    Level: LogLevel;
    MessageTemplate: string;
    Properties: Record<string, any>;
}

export interface AdapterOptions {
    url: string;
    method: 'POST';
    headers: Record<string, string>;
    body: string;
}

// 适配器函数定义：使用者必须提供一个返回 Promise 的函数
export type NetworkAdapter = (options: AdapterOptions) => Promise<any>;

/**
 * 通用工具：将接口 T 中的 K 属性变为可选
 */
export type ToOptional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;


export interface LoggerConfig {
    url: string;
    apiKey?: string;
    batchSize?: number;
    flushInterval?: number;
    globalProperties?: Record<string, any>;
    adapter: NetworkAdapter; // 必传网络适配器
    // 定义回调函数接口
    onEvent?: (event: SeqEvent) => void;        // 消息被追加时
    onEmit?: (events: SeqEvent[]) => void;      // 消息被发送时
}

export class SeqLoggerCore {
    private queue: SeqEvent[] = [];
    private timer: any = null;
    private config: Required<LoggerConfig>;

    constructor(config: LoggerConfig) {
        this.config = {
            batchSize: 10,
            flushInterval: 5000,
            apiKey: '',
            globalProperties: {},
            onEvent: () => { }, // 默认空函数
            onEmit: () => { },  // 默认空函数
            ...config
        };
    }

    private async flush() {
        if (this.queue.length === 0) return;

        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }

        const eventsToSend = [...this.queue];
        this.queue = [];
        // --- 触发 onEmit 钩子 ---
        try {
            this.config.onEmit(eventsToSend);
        } catch (e) {
            console.error('[SeqCore] onEmit 回调执行出错:', e);
        }
        try {
            await this.config.adapter({
                url: `${this.config.url.replace(/\/$/, '')}/api/events/raw`,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(this.config.apiKey ? { 'X-Seq-ApiKey': this.config.apiKey } : {}),
                },
                body: JSON.stringify({ Events: eventsToSend }),
            });
        } catch (error) {
            console.error('[SeqCore] 日志上报失败:', error);
        }
    }

    public log(level: LogLevel, messageTemplate: string, properties: Record<string, any> = {}) {
        const event: SeqEvent = {
            Timestamp: new Date().toISOString(),
            Level: level,
            MessageTemplate: messageTemplate,
            Properties: {
                ...this.config.globalProperties,
                ...properties,
            },
        };

        this.queue.push(event);

        // --- 触发 onEvent 钩子 ---
        try {
            this.config.onEvent(event);
        } catch (e) {
            console.error('[SeqCore] onEvent 回调执行出错:', e);
        }

        if (level === 'Error' || level === 'Fatal' || this.queue.length >= this.config.batchSize) {
            this.flush();
        } else if (!this.timer) {
            this.timer = setTimeout(() => this.flush(), this.config.flushInterval);
        }
    }

    // 快捷方法
    public info(msg: string, props?: any) { this.log('Information', msg, props); }
    public error(msg: string, props?: any) { this.log('Error', msg, props); }
    public warn(msg: string, props?: any) { this.log('Warning', msg, props); }

    public forceFlush() { return this.flush(); }
}