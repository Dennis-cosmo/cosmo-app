import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { TaxonomySector } from "./taxonomy-sector.entity";

@Entity()
export class TaxonomyActivity {
  @PrimaryColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ nullable: true })
  description!: string;

  @Column()
  sectorId!: number;

  @Column({ default: "EU", length: 2 })
  country!: string;

  @Column({ default: "eu-taxonomy" })
  source!: string;

  @Column({ nullable: true })
  version!: string;

  @CreateDateColumn()
  lastUpdated!: Date;

  @Column({ default: true })
  isActive!: boolean;

  @ManyToOne(() => TaxonomySector, (sector) => sector.activities)
  @JoinColumn({ name: "sectorId" })
  sector!: TaxonomySector;

  @Column("simple-array", { nullable: true })
  naceCodes!: string[];

  @Column("simple-array", { nullable: true })
  ciiuCodes!: string[];

  @Column("jsonb", { nullable: true })
  equivalentActivities!: any;
}
