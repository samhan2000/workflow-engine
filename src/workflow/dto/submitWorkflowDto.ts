import { hookDto } from "./hookDto";

export interface SubmitWorkflowDto {
    workflowName: string;
    preHook: hookDto[];
    postHook: hookDto[];
    taskType: string;
    taskId?: string;
    userId?: string;
    roleId?: any;
    taskData: any;
    action: string;
    toRole?: any;
    status: string;
    completeTask?: boolean;
    comments: any;
    additionalData?: any
    responseStructure?: any
}

export interface TriggerHooks {
    hooks: hookDto[];
    data?: any;
    responseStructure?: any;
    userId?: any
    taskId?: string;
}