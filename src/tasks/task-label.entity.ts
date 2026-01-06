import { Column, CreateDateColumn, Entity, Index, ManyToOne, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from "typeorm";
import { Task } from "./task.entity";

@Entity()
// @Index(['taskId', 'name'], { unique: true })
@Unique(['taskId', 'name']) // unique constraint, combination of taskId and name
export class TaskLabel{

  @PrimaryGeneratedColumn('uuid')
  id:string;

  @Column()
  name:string;

  @Column()
  @Index()
  taskId:string;

  // many labels to one task
  @ManyToOne(() => Task, (task) => task.labels, {
    onDelete: 'CASCADE', // when task is deleted, all labels associated will be deleted
    orphanedRowAction: 'delete', // when i update a taske with an empty labels array, all orphane labels will be deleted
  })
  task:Task[];


  @CreateDateColumn()
  createdAt:Date;

  @UpdateDateColumn()
  updatedAt:Date;
}