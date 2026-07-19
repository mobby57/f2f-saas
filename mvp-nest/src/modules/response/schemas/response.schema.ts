import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

export type ResponseDocument = ResponseModel & Document

@Schema({ timestamps: true })
export class ResponseModel {
  @Prop({ type: Types.ObjectId, ref: 'Dossier', required: true })
  dossierId: Types.ObjectId

  @Prop({ type: Types.ObjectId, ref: 'Questionnaire', required: true })
  questionnaireId: Types.ObjectId

  @Prop({ type: Object, required: true })
  answers: Record<string, any>

  @Prop({ default: 1 })
  version: number

  @Prop()
  author?: string
}

export const ResponseSchema = SchemaFactory.createForClass(ResponseModel)
