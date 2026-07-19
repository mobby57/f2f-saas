import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document } from 'mongoose'

export type TemplateDocument = Template & Document

@Schema({ timestamps: true })
export class Template {
  @Prop({ required: true })
  name: string

  @Prop({ required: true })
  engine: string // e.g. handlebars, docx-template

  @Prop({ type: String, required: true })
  content: string

  @Prop({ type: [String], default: [] })
  variables: string[]

  @Prop({ default: 1 })
  version: number
}

export const TemplateSchema = SchemaFactory.createForClass(Template)
