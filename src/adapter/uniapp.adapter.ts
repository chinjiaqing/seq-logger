import type { AdapterOptions, NetworkAdapter, LoggerConfig, ToOptional } from "../core"
import { SeqLoggerCore } from "../core"
declare const uni: any;

const uniAdapter: NetworkAdapter = async (options: AdapterOptions) => {
    return new Promise((resolve, reject) => {
        // 兼容性获取全局 uni 对象
        const uniObj = typeof uni !== 'undefined' ? uni : (globalThis as any).uni;

        if (!uniObj || !uniObj.request) {
            return reject(new Error('当前环境不支持 uni.request'));
        }

        uniObj.request({
            url: options.url,
            method: options.method,
            header: options.headers,
            data: options.body,
            success: (res: any) => resolve(res),
            fail: (err: any) => reject(err)
        });
    });
};


/**
 * 专门为 UniApp 封装的 Logger
 */
export class UniSeqLogger extends SeqLoggerCore {
    constructor(config: ToOptional<LoggerConfig, 'adapter'>) {
        const finalConfig = {
            ...config,
            adapter: config.adapter || uniAdapter
        };
        super(finalConfig);
    }
}