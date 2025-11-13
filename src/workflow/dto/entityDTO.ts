import { UUID } from "crypto"

interface Types {
    "ADDENTITY",
    "EDITENTITY",
    "ASSIGNPERMISSIONS"
}

interface Data {
    name: string
    empId: string
    email: string
    contact: string
    userLocation: string
}

export class EntityDTO {
    clientId: string
    roleId: string[]
    data: string
    permission?: string
    type: Types | string
}