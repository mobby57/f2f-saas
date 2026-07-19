import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

export type SignatureRequestDocument = SignatureRequest & Document

export enum SignatureStatus {
  Pending = 'pending',
  Sent = 'sent',
  Completed = 'completed',
  Declined = 'declined'
}

@Schema({ timestamps: true })
export class SignatureRequest {
  @Prop({ type: Types.ObjectId, ref: 'DocumentVersion', required: true })
  docVersionId: Types.ObjectId

  @Prop({ required: true })
  provider: string

  @Prop({ type: [{ email: String, role: String, status: String }], default: [] })
  signers: Array<{ email: string; role?: string; status?: SignatureStatus }>

  @Prop({ enum: SignatureStatus, default: SignatureStatus.Pending })
  status: SignatureStatus

  @Prop({ type: Object })
  providerMeta?: Record<string, any>
}

export const SignatureRequestSchema = SchemaFactory.createForClass(SignatureRequest)
