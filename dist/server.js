import cluster, { Worker } from "cluster";
import { rootConfigSchema } from "./config-schema.js";
import http from "node:http";
import { workerMessageSchema, workerMessageReplySchema, } from "./server-schema.js";
export async function createServer(config) {
    const { workerCount, port } = config;
    const WORKER_POOL = [];
    const workers = new Array(workerCount);
    if (cluster.isPrimary) {
        console.log("Master Process is up");
        for (let i = 0; i < workerCount; i++) {
            const w = cluster.fork({ config: JSON.stringify(config.config) });
            WORKER_POOL.push(w);
            console.log(`worker process: worker node spinned up ${i}`);
        }
        const server = http.createServer(function (req, res) {
            const index = Math.floor(Math.random() * WORKER_POOL.length);
            const worker = WORKER_POOL.at(index);
            if (!worker) {
                throw new Error("worker not present");
            }
            const payload = {
                requestType: "HTTP",
                headers: req.headers,
                body: null,
                url: `${req.url}`,
            };
            worker.send(payload);
            worker.on('message', async (workerReply) => {
                const reply = await workerMessageReplySchema.parseAsync(JSON.parse(workerReply));
                if (reply.errorCode) {
                    res.writeHead(parseInt(reply.errorCode));
                    res.end(reply.error);
                    return;
                }
                else {
                    res.writeHead(200);
                    res.end(reply.data);
                    return;
                }
            });
        });
        server.listen(port, function () {
            console.log(`Reverse Proxy Ninja 🥷  listening on PORT ${port}`);
        });
    }
    else {
        console.log(`Worker Node 🚀`);
        const config = await rootConfigSchema.parseAsync(JSON.parse(`${process.env.config}`));
        process.on("message", async (message) => {
            const messageValidated = await workerMessageSchema.parseAsync(message);
            const requestURL = messageValidated.url;
            const rule = config.server.rules.find((e) => requestURL.startsWith(e.path));
            if (!rule) {
                const reply = {
                    errorCode: "404",
                    error: `Rule not fuound`,
                };
                if (process.send)
                    return process.send(JSON.stringify(reply));
            }
            const upstreamID = rule?.upstreams[0];
            const upstream = config.server.upstreams.find(e => e.id === upstreamID);
            if (!upstreamID) {
                const reply = {
                    errorCode: "500",
                    error: `upstreamID not fuound`,
                };
                if (process.send)
                    return process.send(JSON.stringify(reply));
            }
            http.request({ host: upstream?.url, path: requestURL }, (proxyRes) => {
                let body = '';
                proxyRes.on('data', (chunk) => {
                    body += chunk;
                });
                proxyRes.on('end', () => {
                    const reply = {
                        data: body,
                    };
                    // 🔴 Missing line — without this, master never gets the reply
                    if (process.send)
                        process.send(JSON.stringify(reply));
                });
            }).end(); // 🔴 also important: call .end() to actually send the request
        });
    }
}
//# sourceMappingURL=server.js.map