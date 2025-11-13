import { forwardRef, Module } from '@nestjs/common';
import { WorkflowController } from './workflow/workflow.controller';
import { WorkflowService } from './workflow/workflow.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { HooksService } from '../hooks/hooks.service';
import { TestService } from './test/test.service';
import { HookDefinition, HOOKS } from './DI/token';
import { HooksModule } from '../hooks/hooks.module';

@Module({
  imports: [PrismaModule, HooksModule],
  controllers: [WorkflowController],
  providers: [WorkflowService, TestService,
    // {
    //   provide: HOOKS,
    //   useFactory: (existingHooks: HookDefinition[], tsvc: TestService, wsvc: WorkflowService) => [
    //     ...existingHooks, // keep previously registered hooks
    //     { name: "testHook", fn: tsvc.getSampleData.bind(tsvc) },
    //     { name: "testArray", fn: wsvc.testArray.bind(wsvc) },
    //   ],
    //   inject: [HOOKS, TestService, WorkflowService],
    // },
  ],
  exports: [WorkflowService, TestService]
})
export class CoreModule { }
