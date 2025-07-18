import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from "typeorm";

@Entity("taxonomy_sync_logs")
export class TaxonomySyncLog {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column()
  source!: string; // "eu_api", "json_file"

  @Column({ length: 10 })
  country!: string; // "EU", "CO", "CR", "PA", "ALL"

  @CreateDateColumn()
  syncDate!: Date;

  @Column({ default: 0 })
  sectorsCount!: number;

  @Column({ default: 0 })
  activitiesCount!: number;

  @Column({ default: "success" })
  status!: string; // "success", "failed", "partial"

  @Column({ nullable: true, type: "text" })
  errorMessage?: string;

  @Column({ nullable: true })
  duration?: number; // En milisegundos
}
