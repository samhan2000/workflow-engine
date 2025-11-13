import { HookFunction } from "../../dto/hookDto";

export const HOOKS = Symbol('HOOKS');
export type HookDefinition = { name: string; fn: HookFunction };