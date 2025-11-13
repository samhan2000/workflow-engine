import { Injectable } from '@nestjs/common';

@Injectable()
export class TestService {

    constructor() { }

    getSampleData() {
        return {
            "name": "Samhan",
            "age": 25,
            "address": {
                "street": "123 Main St",
                "city": "New York",
                "state": "NY",
                "zip": "10001"
            }
        }
    }
}
