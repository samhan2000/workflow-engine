import { Global, Module } from '@nestjs/common';
import { HooksService } from './hooks.service';
import { HOOKS } from '../core/DI/token';

@Global()
@Module({
    providers: [
        HooksService,
        {
            provide: HOOKS,
            useValue: [],
        },
    ],
    exports: [HooksService, HOOKS],
})
export class HooksModule { }
