import { z } from "zod";
export declare const workerMessageSchema: z.ZodObject<{
    requestType: z.ZodEnum<{
        HTTP: "HTTP";
    }>;
    headers: z.ZodAny;
    body: z.ZodAny;
    url: z.ZodString;
}, z.core.$strip>;
export declare const workerMessageReplySchema: z.ZodObject<{
    data: z.ZodOptional<z.ZodString>;
    error: z.ZodOptional<z.ZodString>;
    errorCode: z.ZodOptional<z.ZodEnum<{
        404: "404";
        500: "500";
    }>>;
}, z.core.$strip>;
export type workerMessageType = z.infer<typeof workerMessageSchema>;
export type workerMessageReplyType = z.infer<typeof workerMessageReplySchema>;
//# sourceMappingURL=server-schema.d.ts.map