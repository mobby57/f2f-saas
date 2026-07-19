import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

export type DossierDocument = Dossier & Document

@Schema({ timestamps: true })
export class Dossier {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId

  @Prop({ required: true })
  title: string

  @Prop()
  type?: string

  @Prop({ default: 'draft' })
  status: string

  @Prop({ type: Object })
  metadata?: Record<string, any>

  @Prop({ type: [Types.ObjectId], ref: 'DocumentVersion' })
  versions?: Types.ObjectId[]
}

export const DossierSchema = SchemaFactory.createForClass(Dossier)
