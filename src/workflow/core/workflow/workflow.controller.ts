import { Body, Controller, Post } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import type { SubmitWorkflowDto, TriggerHooks } from '../../dto/submitWorkflowDto';

@Controller('workflow')
export class WorkflowController {

    constructor(private workflowService: WorkflowService) { }

    @Post("submit")
    async submitWorkflow(@Body() req: SubmitWorkflowDto) {
        await this.workflowService.submitTask(req)
    }
    @Post("trigger")
    async triggerHooks(@Body() req: TriggerHooks) {
        return await this.workflowService.triggerHooks(req)
    }
}
