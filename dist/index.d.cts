/**
 * 日志类型定义
 */
type LogLevel = 'Verbose' | 'Debug' | 'Information' | 'Warning' | 'Error' | 'Fatal';
interface SeqEvent {
    Timestamp: string;
    Level: LogLevel;
    MessageTemplate: string;
    Properties: Record<string, any>;
}
interface AdapterOptions {
    url: string;
    method: 'POST';
    headers: Record<string, string>;
    body: string;
}
type NetworkAdapter = (options: AdapterOptions) => Promise<any>;
/**
 * 通用工具：将接口 T 中的 K 属性变为可选
 */
type ToOptional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
interface LoggerConfig {
    url: string;
    apiKey?: string;
    batchSize?: number;
    flushInterval?: number;
    globalProperties?: Record<string, any>;
    adapter: NetworkAdapter;
    onEvent?: (event: SeqEvent) => void;
    onEmit?: (events: SeqEvent[]) => void;
}
declare class SeqLoggerCore {
    private queue;
    private timer;
    private config;
    constructor(config: LoggerConfig);
    private flush;
    log(level: LogLevel, messageTemplate: string, properties?: Record<string, any>): void;
    info(msg: string, props?: any): void;
    error(msg: string, props?: any): void;
    warn(msg: string, props?: any): void;
    forceFlush(): Promise<void>;
}

/**
 * 适用于浏览器环境的fetch
 */
declare class SeqLogger extends SeqLoggerCore {
    constructor(config: ToOptional<LoggerConfig, 'adapter'>);
}

/**
 * 专门为 UniApp 封装的 Logger
 */
declare class UniSeqLogger extends SeqLoggerCore {
    constructor(config: ToOptional<LoggerConfig, 'adapter'>);
}

export { type AdapterOptions, type LogLevel, type LoggerConfig, type NetworkAdapter, type SeqEvent, SeqLogger, SeqLoggerCore, type ToOptional, UniSeqLogger };
