export type HookFunction = (payload?: any) => any;

export type hookDto = {
    name: string
    func?: HookFunction
    payload: Record<string, any> | any[]
    bubbleResult?: boolean
    conditions?: any[]
    executeAsync?: boolean
}

export type HookConfig = {
    responseStructure?: any
}