import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { Organization } from "./organization.entity";
import { TaxonomySector } from "./taxonomy-sector.entity";
import { TaxonomyActivity } from "./taxonomy-activity.entity";

export enum TaxonomySource {
  EU = "EU",
  CO = "CO", // Colombia
  CR = "CR", // Costa Rica
  PA = "PA", // Panamá
  CUSTOM = "CUSTOM",
}

// Interfaz para las actividades de taxonomía
export interface TaxonomyActivityData {
  id: number;
  name: string;
  sectorId: number;
  sectorName?: string;
  naceCodes?: string[];
  ciiuCodes?: string[];
  description?: string;
}

// Interfaz para los sectores de taxonomía
export interface TaxonomySectorData {
  id: number;
  name: string;
  description?: string;
  code?: string;
}

// Interfaz para los metadatos de taxonomía
export interface TaxonomyMetadata {
  totalSectors: number;
  totalActivities: number;
  countries: string[];
  lastSync?: Date;
  version?: string;
}

@Entity("organization_taxonomies")
export class OrganizationTaxonomy {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "organization_id" })
  @Index()
  organizationId!: string;

  @ManyToOne(() => Organization, { onDelete: "CASCADE" })
  @JoinColumn({ name: "organization_id" })
  organization!: Organization;

  @Column({
    type: "enum",
    enum: TaxonomySource,
    default: TaxonomySource.EU,
  })
  @Index()
  source!: TaxonomySource;

  @Column({ type: "varchar", nullable: true })
  country?: string;

  // Referencias a sectores y actividades por país (unificadas en JSON)
  @Column({ type: "jsonb", nullable: true })
  sectors?: TaxonomySectorData[];

  @Column({ type: "jsonb", nullable: true })
  activities?: TaxonomyActivityData[];

  // Información adicional
  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  alignmentPercentage?: number;

  @Column({ type: "text", nullable: true })
  notes?: string;

  @Column({ type: "jsonb", nullable: true })
  metadata?: TaxonomyMetadata;

  // Nuevos campos para taxonomías multi-país
  @Column({ name: "primary_country", type: "varchar", length: 2, default: "EU", nullable: true })
  primaryCountry?: string; // País principal de la organización

  @Column({ name: "taxonomy_versions", type: "jsonb", nullable: true })
  taxonomyVersions?: any; // Versiones de taxonomías por país

  @Column({ name: "cross_country_mapping", type: "jsonb", nullable: true })
  crossCountryMapping?: any; // Mapeo de taxonomías entre países

  // Campos para tracking
  @Column({ type: "boolean", default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
} 