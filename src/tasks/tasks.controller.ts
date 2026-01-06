import { BadRequestException, 
  Body, 
  Controller, 
  Delete, ForbiddenException, Get, HttpCode, HttpStatus, 
  NotFoundException, Param, Patch, 
  Post, Query } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { FindOneParams } from './dto/find-one.params';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { WrongTaskStatusException } from './exceptions/wrong-task-status.exception';
import { Task } from './task.entity';
import { CreateTaskLabelDto } from './dto/create-task-label.dto';
import { FindTaskParams } from './dto/find-task.params';
import { PaginationParams } from '../common/pagination.params';
import { PaginationResponse } from '../common/pagination.response';
import { CurrentUserId } from '../users/decorators/current-user-id.decorators';

@Controller('tasks')
export class TasksController {

  constructor(
    private readonly tasksService: TasksService
  ) {}

  // order of apis matters

  @Get()
  public async findAll(
    @Query() filters: FindTaskParams,
    @Query() pagination: PaginationParams,
    @CurrentUserId() userId: string
  ): Promise<PaginationResponse<Task>> {
    const [tasks, total] = await this.tasksService.findAll(filters, pagination, userId);
    return {
      data: tasks,
      meta: {
        total,
        offset: pagination.offset,
        limit: pagination.limit
      }
    };
  }

  @Get(':id')
  public async findOne(
    @Param() params: FindOneParams,
    @CurrentUserId() userId: string
  ): Promise<Task | null> {

    // is the controller that has to handle the undefined case
    const task = await this.findOneOrFail(params.id);
    this.checkTaskOwnership(task, userId);
    return task;
  }

  @Post()
  // public async create(@Body() createTaskDto: CreateTaskDto): Promise<Task> {
  //   return await this.tasksService.createTask(createTaskDto);
  // }
  public async create(
    @Body() createTaskDto: CreateTaskDto,
    // @Request() request: AuthRequest,
    @CurrentUserId() userId: string, // the user id is in the token
  ): Promise<Task> {
    return await this.tasksService.createTask({
      ...createTaskDto,
      // userId: request.user.sub,
      userId
    });
  }
  
  @Patch(':id/')
  public async updateTask(
    @Param() params: FindOneParams, 
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUserId() userId: string
  ): Promise<Task> {
    
    const task = await this.findOneOrFail(params.id);
    this.checkTaskOwnership(task, userId);
    try {
      return await this.tasksService.updateTask(task, updateTaskDto);
    } 
    catch (error) {
      if (error instanceof WrongTaskStatusException) {
        throw new BadRequestException([error.message]);
      }
      throw error;
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT) // just for exercise
  public async deleteTask(@Param() params: FindOneParams,
  @CurrentUserId() userId: string
): Promise<void> {
    const task = await this.findOneOrFail(params.id);
    this.checkTaskOwnership(task, userId);
    await this.tasksService.deleteTask(task);
  }

  @Post(':id/labels')
  async addLabels(
    @Param() params: FindOneParams,
    @Body() labelDtos: CreateTaskLabelDto[],
    @CurrentUserId() userId: string
  ): Promise<Task> {
    const task = await this.findOneOrFail(params.id);
    this.checkTaskOwnership(task, userId);
    return await this.tasksService.addLabels(task, labelDtos);
  }

  @Delete(':id/labels')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeLabels(
    @Param() params: FindOneParams,
    @Body() labelsToRemove: string[],
    @CurrentUserId() userId: string
  ): Promise<void> {
    const task = await this.findOneOrFail(params.id);
    this.checkTaskOwnership(task, userId);
    await this.tasksService.removeLabels(task, labelsToRemove);
  }

  private async findOneOrFail(id: string): Promise<Task> {
    const task = await this.tasksService.findOne(id);
    if (task) {
      return task;
    } 
    throw new NotFoundException('Task not found');
  }

  private checkTaskOwnership(task: Task, userId: string): void {
    if (task.userId !== userId) {
      throw new ForbiddenException('You can only access your own tasks');
    }
  }
}
