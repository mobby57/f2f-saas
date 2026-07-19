import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document } from 'mongoose'

export type CompanyDocument = Company & Document

@Schema({ timestamps: true })
export class Company {
  @Prop({ required: true })
  name: string

  @Prop({ required: true, unique: true })
  siret: string

  @Prop()
  primaryContact?: {
    name?: string
    email?: string
    phone?: string
  }

  @Prop({ type: Object })
  metadata?: Record<string, any>
}

export const CompanySchema = SchemaFactory.createForClass(Company)
