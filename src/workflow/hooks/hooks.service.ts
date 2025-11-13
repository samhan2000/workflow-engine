import { Inject, Injectable, Logger } from '@nestjs/common';
import { HookDefinition, HOOKS } from '../core/DI/token';
import { HookConfig, hookDto, HookFunction } from '../dto/hookDto';
import { checkConditions } from '../helpers/conditionValidator';
import { payloadGenerator, flattenObject } from '../helpers/payloadHelper';


@Injectable()
export class HooksService {
    private readonly hooks: Map<string, HookFunction> = new Map();
    private readonly logger = new Logger(HooksService.name);

    constructor(@Inject(HOOKS) hookDefenitions: HookDefinition[]) {
        hookDefenitions.forEach(h => this.hooks.set(h.name, h.fn))
        console.log(this.hooks, "HOOK DEFENITIONS")
    }

    registerHooks(newHooks: HookDefinition[]) {
        newHooks.forEach(h => this.hooks.set(h.name, h.fn));
        console.log(this.hooks, "HOOKS")
    }

    getHook(name: string): HookFunction | undefined {
        return this.hooks.get(name);
    }

    /**
     * Executes a list of hooks in a sequence, can pass the output of one
     * to the input of the next. This is the core of the dynamic function execution.
     * @param hooks A list of named instruction for the hooks to execute.
     * @param data Base data for executing payloads
     * @returns The final payload after all hooks have been executed.
     */
    async executeHooks(hooks: hookDto[], data = {}, hooksConfig?: HookConfig): Promise<any> {
        this.logger.log(`Executing hooks`)
        let currentPayload: any = hooks[0]?.payload

        for (const hookFn of hooks) {
            const hook: HookFunction | undefined = this.getHook(hookFn.name)
            console.log(hook, "HOOK")
            if (!hook) {
                continue
            }

            if (hookFn.conditions && !checkConditions(hookFn.conditions)) {
                currentPayload = null
                continue
            }

            try {
                if (currentPayload == null) currentPayload = hookFn.payload
                console.log(currentPayload, "CURRENT PAYLOAD")
                this.logger.log(`Executing hook: "${hookFn.name}"`)
                console.log(payloadGenerator(currentPayload, data), "PAYLOAD BEFORE CALL")
                const result = hookFn?.executeAsync ? hook(payloadGenerator(currentPayload, data)) : await hook(payloadGenerator(currentPayload, data))
                console.log(result, "RESULT")
                if (result !== undefined && !hookFn?.executeAsync) {
                    data = { ...data, ...flattenObject(result) }
                }
                currentPayload = hookFn?.bubbleResult ? result : null
            } catch (error) {
                this.logger.error(`Error executing hook "${hookFn.name}":`, error)
                throw error
            }
        }

        this.logger.log(`All hooks executed successfully.: ${JSON.stringify(data)}`)
        let response = structuredClone(data)
        if (hooksConfig?.responseStructure) {
            response = payloadGenerator(hooksConfig.responseStructure, data)
        }
        console.log(response, "RESPONSE")
        return {
            data: response
        }
    }
}
