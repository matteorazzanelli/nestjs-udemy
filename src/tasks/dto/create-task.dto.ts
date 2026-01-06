import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, ValidateNested } from "class-validator";
import { TaskStatus } from "../task.model";
import { CreateTaskLabelDto } from "./create-task-label.dto";
import { Type } from "class-transformer";

export class CreateTaskDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  description: string;
  
  @IsNotEmpty()
  @IsEnum(TaskStatus)
  status: TaskStatus;

  // // temporary measure it is not the best practice
  // // the client should not send the user id
  // @IsNotEmpty()
  // @IsUUID()
  userId: string

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateTaskLabelDto) // to validate at run time, type is lost at compile time
  labels?: CreateTaskLabelDto[]
}