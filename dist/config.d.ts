export declare function parseYAMLConfig(filepath: string): Promise<string>;
export declare function validateConfig(config: string): Promise<{
    server: {
        listen: number;
        workers?: number | undefined;
        upstreams: {
            id: string;
            url: string;
        }[];
        headers: {
            key: string;
            value: string;
        }[];
        rules: {
            path: string;
            upstreams: string[];
        }[];
    };
}>;
//# sourceMappingURL=config.d.ts.map