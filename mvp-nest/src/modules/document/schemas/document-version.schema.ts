import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

export type DocumentVersionDocument = DocumentVersion & Document

@Schema({ timestamps: true })
export class DocumentVersion {
  @Prop({ type: Types.ObjectId, ref: 'Dossier', required: true })
  dossierId: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: 'Template', required: true })
  templateId: Types.ObjectId

  @Prop({ required: true })
  renderedUrl: string // S3 or storage URL

  @Prop({ required: true })
  format: string // pdf, docx, html

  @Prop()
  checksum?: string

  @Prop()
  createdBy?: string
}

export const DocumentVersionSchema = SchemaFactory.createForClass(DocumentVersion)
