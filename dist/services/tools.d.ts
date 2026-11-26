import type { SearchService } from './search';
import type { MemoryService } from './memory';
export declare class ToolsService {
    private readonly searchService;
    private readonly memoryService;
    constructor(searchService: SearchService, memoryService: MemoryService);
    /**
     * Universal tool definitions compatible with Vercel AI SDK (ai package).
     *
     * Usage:
     * const { text } = await generateText({
     *   model: openai('gpt-4o'),
     *   tools: ud.tools.all,
     *   prompt: 'Find recent tech news and store the findings.'
     * });
     */
    get all(): {
        ultrademon_search: {
            description: string;
            parameters: {
                type: string;
                properties: {
                    query: {
                        type: string;
                        description: string;
                    };
                    mode: {
                        type: string;
                        enum: number[];
                        description: string;
                    };
                    num_results: {
                        type: string;
                        description: string;
                    };
                };
                required: string[];
            };
            execute: ({ query, mode, num_results }: {
                query: string;
                mode?: 1 | 2 | 3;
                num_results?: number;
            }) => Promise<{
                title: string;
                url: string;
                snippet: string;
            }[]>;
        };
        memory_store: {
            description: string;
            parameters: {
                type: string;
                properties: {
                    content: {
                        type: string;
                        description: string;
                    };
                    category: {
                        type: string;
                        description: string;
                    };
                    scale: {
                        type: string;
                        enum: string[];
                        description: string;
                    };
                    container_tag: {
                        type: string;
                        description: string;
                    };
                };
                required: string[];
            };
            execute: ({ content, category, scale, container_tag }: {
                content: string;
                category?: string;
                scale?: any;
                container_tag?: string;
            }) => Promise<{
                status: string;
                memory_id: string;
                scale: import("..").MemoryScale | undefined;
            }>;
        };
        memory_recall: {
            description: string;
            parameters: {
                type: string;
                properties: {
                    query: {
                        type: string;
                        description: string;
                    };
                    limit: {
                        type: string;
                        description: string;
                    };
                    container_tag: {
                        type: string;
                        description: string;
                    };
                };
                required: string[];
            };
            execute: ({ query, limit, container_tag }: {
                query: string;
                limit?: number;
                container_tag?: string;
            }) => Promise<{
                memory_id: string;
                content: string;
                score: number;
            }[]>;
        };
    };
    /**
     * OpenAI function tool specifications.
     */
    get openai(): ({
        type: "function";
        function: {
            name: string;
            description: string;
            parameters: {
                type: string;
                properties: {
                    query: {
                        type: string;
                        description: string;
                    };
                    mode: {
                        type: string;
                        enum: number[];
                        description: string;
                    };
                    content?: undefined;
                    category?: undefined;
                };
                required: string[];
            };
        };
    } | {
        type: "function";
        function: {
            name: string;
            description: string;
            parameters: {
                type: string;
                properties: {
                    content: {
                        type: string;
                        description: string;
                    };
                    category: {
                        type: string;
                        description: string;
                    };
                    query?: undefined;
                    mode?: undefined;
                };
                required: string[];
            };
        };
    } | {
        type: "function";
        function: {
            name: string;
            description: string;
            parameters: {
                type: string;
                properties: {
                    query: {
                        type: string;
                        description: string;
                    };
                    mode?: undefined;
                    content?: undefined;
                    category?: undefined;
                };
                required: string[];
            };
        };
    })[];
    /**
     * Anthropic Claude tool specifications.
     */
    get anthropic(): ({
        name: string;
        description: string;
        input_schema: {
            type: string;
            properties: {
                query: {
                    type: string;
                    description: string;
                };
                mode: {
                    type: string;
                    enum: number[];
                };
                content?: undefined;
                category?: undefined;
            };
            required: string[];
        };
    } | {
        name: string;
        description: string;
        input_schema: {
            type: string;
            properties: {
                content: {
                    type: string;
                    description: string;
                };
                category: {
                    type: string;
                };
                query?: undefined;
                mode?: undefined;
            };
            required: string[];
        };
    } | {
        name: string;
        description: string;
        input_schema: {
            type: string;
            properties: {
                query: {
                    type: string;
                    description: string;
                };
                mode?: undefined;
                content?: undefined;
                category?: undefined;
            };
            required: string[];
        };
    })[];
    /**
     * Dispatch tool call from OpenAI or Anthropic tool execution.
     */
    handleToolCall(name: string, args: Record<string, any>): Promise<unknown>;
}
