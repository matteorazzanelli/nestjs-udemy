import { Injectable } from '@nestjs/common';
import { TaskStatus } from './task.model';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { WrongTaskStatusException } from './exceptions/wrong-task-status.exception';
import { FindOptionsWhere, Like, Repository } from 'typeorm';
import { Task } from './task.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateTaskLabelDto } from './dto/create-task-label.dto';
import { TaskLabel } from './task-label.entity';
import { FindTaskParams } from './dto/find-task.params';
import { PaginationParams } from 'src/common/pagination.params';

@Injectable()
export class TasksService {

  constructor(
    @InjectRepository(Task) // meta data for Repository<>
    private readonly tasksRepository: Repository<Task>,  // inject repository
    // repeat 'Task' inside InjectRepository since types disappears at run time 
    // so nestjs doesn't know what entity it is

    @InjectRepository(TaskLabel) // meta data for Repository<>
    private readonly labelsRepository: Repository<TaskLabel>  // inject repository
  ) {}

  public async findAll(
    filters: FindTaskParams,
    pagination: PaginationParams,
    userId: string
  ): Promise<[Task[], number]> {
    
    // create query builder
    const query = this.tasksRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.labels', 'labels')
      .where('task.userId = :userId', { userId });
    
    if (filters.status) {
      query.andWhere('task.status = :status', { status: filters.status });
    }

    if (filters.search?.trim()) {
      // search for title or description
      query.andWhere('task.title ILIKE :search OR task.description ILIKE :search', 
        { search: `%${filters.search}%` });
    }

    // subquery for fetching task with specific label name
    if(filters.labels?.length) {
      const subQuery = query.subQuery()
        .select('labels.taskId')
        .from('task_label', 'labels')
        .where('labels.name IN (:...labels)', { labels: filters.labels })
        .getQuery(); // give the sql that we can add to the main query

      query.andWhere('task.id IN (' + subQuery + ')');
    }

    // order by
    query.orderBy(
      `task.${filters.sortBy}`, filters.sortOrder 
    );

    query.skip(pagination.offset).take(pagination.limit);

    // // search for labels
    // if (filters.labels?.length) {
    //   query.andWhere('labels.name IN (:...labels)', { labels: filters.labels });
    // }

    console.log(query.getSql())

    const tasks = await query.getManyAndCount();

    return tasks;

    // const where: FindOptionsWhere<Task> = {};
    // if (filters.status) {
    //   where.status = filters.status;
    // }

    // if (filters.search?.trim()) {
    //   // search for title or description
    //   where.title = Like(`%${filters.search}%`);
    //   where.description = Like(`%${filters.search}%`);
    // }

    // return await this.tasksRepository.findAndCount({
    //   // where: {
    //   //   status: filters.status,
    //   // },
    //   where,
    //   relations: ['labels'],
    //   skip: pagination.offset,
    //   take: pagination.limit
    // });
  }

  public async findOne(id: string): Promise<Task | null> {
    // return await this.tasksRepository.findOneBy({ id });
    // to find also all the labels we nedd the following
    return await this.tasksRepository.findOne({
      where: { id },
      relations: ['labels']
    });
  }

  public async createTask(createTaskDto: CreateTaskDto): Promise<Task> {
    if(createTaskDto.labels) {
      // if labels is not empty, make sure they are unique
      createTaskDto.labels = this.getUniqueLabels(createTaskDto.labels);
    }
    // create and update at the same time
   return await this.tasksRepository.save(createTaskDto); 
   // it save also taskLabels
   // it is atomic
  }
  
  public async updateTask(task: Task, updateTaskDto: UpdateTaskDto): Promise<Task> {
    // we already know that task exists and updateTaskDto is valid
    // Object.assign(task, updateTaskDto);
    // check if the status is valid
    if (updateTaskDto.status && !this.isValidStatusTransition(task.status, updateTaskDto.status)) {
      throw new WrongTaskStatusException('Invalid status transition');
    }

    if(updateTaskDto.labels) {
      // if labels is not empty, make sure they are unique
      updateTaskDto.labels = this.getUniqueLabels(updateTaskDto.labels);
    }
    
    Object.assign(task, updateTaskDto);
    // the same as in createTask (labels will be updated as well)
    
    return await this.tasksRepository.save(task);
  }

  public async removeLabels(task: Task, labelsToRemove: string[]): Promise<Task> {
    // remove existing labels from labels array
    // way to solve
      // remove labels from task.labels and save() teh task
      // use the query builder
    // go with the first one
    task.labels = task.labels.filter((label) => !labelsToRemove.includes(label.name));
    return await this.tasksRepository.save(task);
  }

  public async deleteTask(task: Task): Promise<void> {
    // delete: opera direttamente sul database, cancella per condizione
    // remove: lavora sull'entity in memoria, rispetta i lifecycle
    await this.tasksRepository.remove(task);
  }

  public async addLabels(task: Task, labelDtos: CreateTaskLabelDto[]): Promise<Task> {
    // deduplicate DTOs & get existing names
    const existingNames = new Set(task.labels.map((label) => label.name));
    const labels = this.getUniqueLabels(labelDtos)
      // new labels aren't already existing ones
      .filter((dto) => !existingNames.has(dto.name))
      .map((labelDto) => this.labelsRepository.create(labelDto));
      // const labels = labelDtos.map((labelDto) => this.labelsRepository.create(labelDto));
    // we save new ones only if there are any real new ones
    if(labels.length > 0) {
      task.labels = [...task.labels, ...labels];
      await this.tasksRepository.save(task);
    }
    return task;
  }

  private isValidStatusTransition(
    currentStatus: TaskStatus,
    newStatus: TaskStatus
  ): boolean {
    const statusOrder = [
      TaskStatus.OPEN,
      TaskStatus.IN_PROGRESS,
      TaskStatus.DONE
    ]
    return statusOrder.indexOf(currentStatus) < statusOrder.indexOf(newStatus);
  }

  // private getUniqueLabels(labels: CreateTaskLabelDto[]): CreateTaskLabelDto[] {
  //   const uniqueLabels = new Set<CreateTaskLabelDto>();
  //   labels.forEach((label) => uniqueLabels.add(label));
  //   return Array.from(uniqueLabels);
  // }
  private getUniqueLabels(labels: CreateTaskLabelDto[]): CreateTaskLabelDto[] {
    const uniqueNames = [...new Set(labels.map((label) => label.name))];
    return uniqueNames.map((name) => ({ name }));
  }
}
