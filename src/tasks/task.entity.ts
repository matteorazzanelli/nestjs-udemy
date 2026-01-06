import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { TaskStatus } from "./task.model";
import { User } from "../users/user.entity";
import { TaskLabel } from "./task-label.entity";

// one-to-many (User has many task)
// 1) User entity - user table - id column
// 2) Task - task - userId
@Entity()
export class Task {

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false
  })
  title: string;

  @Column({
    type: 'text',
    nullable: false
  })
  description: string;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.OPEN
  })
  status: TaskStatus;

  @Column()
  userId: string // temporary, will be removed

  // many tasks can belong to a single users
  @ManyToOne(() => User, (user) => user.tasks, {
    onDelete: 'CASCADE', // when user is deleted, all tasks will be deleted
    nullable: false, // user is required
  })
  user: User;

  // one task can have many labels
  @OneToMany(() => TaskLabel, (label) => label.task, {
    cascade: true, // typeorm level, each single time you create/update a task, all labels will be created/updated
    // since at the application level, we won't want to delete labels
  })
  labels: TaskLabel[] // this allows us to save labels while saving the task (it is done by typeorm)

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date
}