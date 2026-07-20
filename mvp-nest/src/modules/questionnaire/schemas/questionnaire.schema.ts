import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document } from 'mongoose'

export type QuestionnaireDocument = Questionnaire & Document

@Schema({ timestamps: true })
export class Questionnaire {
  @Prop({ required: true })
  name: string

  @Prop({ type: Object, required: true })
  schema: any // JSON Schema or custom structure

  @Prop({ type: [{ when: Object, show: Array }], default: [] })
  conditions?: Array<any>

  @Prop({ default: 1 })
  version: number
}

export const QuestionnaireSchema = SchemaFactory.createForClass(Questionnaire)
