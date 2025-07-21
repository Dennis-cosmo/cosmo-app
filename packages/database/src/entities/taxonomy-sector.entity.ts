import {
  Entity,
  Column,
  PrimaryColumn,
  OneToMany,
  CreateDateColumn,
} from "typeorm";
import { TaxonomyActivity } from "./taxonomy-activity.entity";

@Entity()
export class TaxonomySector {
  @PrimaryColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ nullable: true })
  originalName!: string;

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

  @OneToMany(() => TaxonomyActivity, (activity) => activity.sector)
  activities!: TaxonomyActivity[];
}
