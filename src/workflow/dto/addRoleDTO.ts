import { IsNotEmpty, IsString } from "class-validator";

export class AddRole {
    @IsString()
    @IsNotEmpty()
    clientCode: String;
    @IsString()
    @IsNotEmpty()
    name: string;
    @IsNotEmpty()
    role: String[];
    @IsNotEmpty()
    permission: object;
}