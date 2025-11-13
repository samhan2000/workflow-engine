import { BadRequestException, Injectable, InternalServerErrorException, OnModuleInit } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { WORKFLOWMAP } from '../../configs/worflows';
import { SubmitWorkflowDto, TriggerHooks } from '../../dto/submitWorkflowDto';
import { getValueFromContext } from '../../helpers/conditionValidator';
import { payloadGenerator } from '../../helpers/payloadHelper';
import { HooksService } from '../../hooks/hooks.service';


@Injectable()
export class WorkflowService implements OnModuleInit {

    constructor(private prisma: PrismaService, private hooksService: HooksService) { }

    onModuleInit() {
        this.hooksService.registerHooks([
            { name: "testArray", fn: this.testArray.bind(this) },
        ])
    }

    async submitTask(payload: SubmitWorkflowDto): Promise<any> {
        console.log(payload, "PAYLOAD")
        try {
            let taskExists = false
            let taskId = payload.taskId
            if (!payload?.taskId) {
                taskId = crypto.randomUUID()
                taskExists = false
            }

            let resultData = {}
            if (payload?.preHook) {
                resultData = await this.hooksService.executeHooks(payload?.preHook)
                console.log(resultData, "RESULT DATA")
            }

            const workflowDef = WORKFLOWMAP.get(payload.workflowName)
            if (!workflowDef) {
                throw Error("Workflow not found")
            }


            const { task, status, role } = this.getNextRoleAndStatus(workflowDef, payload)

            const [newTask, _step] = await Promise.all([
                await this.prisma.taskWorflow.upsert({
                    where: {
                        taskId: taskId
                    },
                    update: {
                        ...(payload?.taskData && { taskData: payloadGenerator(payload.taskData, resultData), }),
                        currentRoles: role,
                        status: getValueFromContext(payload.status, resultData) ?? status,
                        workflowName: workflowDef.workflowDescription,
                        updatedBy: payload?.userId
                    },
                    create: {
                        taskId: taskId!,
                        taskData: payloadGenerator(payload.taskData, resultData),
                        currentRoles: role,
                        status: getValueFromContext(payload.status, resultData) ?? status,
                        workflowName: workflowDef.workflowDescription,
                        createdBy: payload?.userId
                    }
                }),

                this.prisma.workflowStep.create({
                    data: {
                        taskId: taskId!,
                        taskData: payloadGenerator(payload.taskData, resultData),
                        action: payload.action,
                        performedByRole: Array.isArray(payload.roleId) ? payload.roleId[0] : payload.roleId, // If User id is provided instead of role id get from user engine
                        status: getValueFromContext(payload.status, resultData) ?? status,
                        comments: payload.comments,
                        additionalData: payload?.additionalData,
                        workflowName: task
                    }
                })
            ])

            if (newTask.taskData && typeof newTask.taskData === 'object') {
                const { taskData, ...rest } = newTask
                resultData = { ...resultData, ...taskData, ...rest }
            }

            if (payload?.postHook) {
                const postHookData = await this.hooksService.executeHooks(payload?.postHook, resultData)
                if (postHookData) resultData = { ...resultData, ...postHookData }
            }

            if (payload?.responseStructure) {
                resultData = payloadGenerator(payload.responseStructure, resultData)
            }

            return resultData;
        } catch (err) {
            console.log(err, "CAUGHT")
            throw new BadRequestException(err?.message)
        }
    }

    /**
     * Handles the review process of a task (approval or rejection).
     * This is the function that would be called by your `POST /review-task` endpoint.
     * @param reviewTaskDto The DTO containing the review data.
     * @returns The updated Task object.
     */
    // async reviewTask(reviewTaskDto: any): Promise<any> {
    //     const { taskId, performedByRole, action, comments } = reviewTaskDto;

    //     const task = await this.prisma.task.findUnique({
    //         where: { id: taskId },
    //     });

    //     if (!task) {
    //         const newStep = await this.prisma.workflowStep.create({
    //             data: {
    //                 taskId,
    //                 action: action,
    //                 performedByRole,
    //                 comments,
    //             },
    //         });
    //     }
    //     // 3. Determine the next status and roles based on the action.
    //     let nextStatus = task.status;
    //     let nextRoles = task.currentRoles;

    //     const updatedTask = await this.prisma.task.update({
    //         where: { id: taskId },
    //         data: {
    //             status: nextStatus,
    //             currentRoles: nextRoles,
    //         },
    //     });

    //     // Return the updated task data to the caller.
    //     return updatedTask;
    // }

    getNextRoleAndStatus(workflowDef: any, payload: SubmitWorkflowDto) {
        const { taskType, action } = payload;

        const currentTask = workflowDef.tasks[taskType];
        if (!currentTask) {
            throw new Error(`Unknown task type: ${taskType}`);
        }
        console.log(currentTask, "CURRENT TASK")
        if (!currentTask.transitions || Object.keys(currentTask.transitions).length === 0) {
            return {
                task: taskType,
                status: currentTask.status,
                role: currentTask.role ?? null,
            };
        }

        const nextTaskKey = currentTask.transitions[action];
        if (!nextTaskKey) {
            throw new Error(`No transition for action "${action}" from task "${taskType}"`);
        }

        return this.getNextRoleAndStatus(workflowDef, {
            ...payload,
            taskType: nextTaskKey,
            action: payload.action,
        });
    }


    async triggerHooks(req: TriggerHooks) {
        if (!req?.hooks || req?.hooks.length === 0) throw new BadRequestException("No hooks provided")

        try {
            const response = await this.hooksService.executeHooks(req.hooks, req?.data, req?.responseStructure)
            return response
        } catch (err: any) {
            throw new InternalServerErrorException({
                message: `Workflow failed`,
                userDisplayMessage: err?.message ?? err?.userDisplayMessage,
                responseStatus: err?.responseStatus ?? 500,
            });
        }
    }


    testArray() {
        console.log("TEST ARRAY")
        return {
            "data": [
                { "name": "Sam", "age": 25 },
                { "name": "John", "age": 30 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 },
                { "name": "Jane", "age": 28 }]
        }
    }

}
