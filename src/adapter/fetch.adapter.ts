import type { AdapterOptions, NetworkAdapter, LoggerConfig, ToOptional } from "../core"
import { SeqLoggerCore } from "../core"

const fetchAdapter: NetworkAdapter = async (options: AdapterOptions) => {
    const res = await fetch(options.url, {
        method: options.method,
        headers: options.headers,
        body: options.body
    });
    if (!res.ok) throw new Error(res.statusText);
    return res;
};


/**
 * 适用于浏览器环境的fetch
 */
export class SeqLogger extends SeqLoggerCore {
    constructor(config: ToOptional<LoggerConfig, 'adapter'>) {
        const finalConfig = {
            ...config,
            adapter: config.adapter || fetchAdapter
        };
        super(finalConfig);
    }
}