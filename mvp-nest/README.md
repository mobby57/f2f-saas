NestJS MVP module (mvp-nest)

This folder contains starter Mongoose schemas and a minimal module layout for the LegalPlace-inspired MVP.

How to use
1. Copy the folder into a NestJS project or install NestJS in this repo.
2. Add dependencies: @nestjs/mongoose mongoose
3. Import schemas in your module, e.g.:

```ts
import { MongooseModule } from '@nestjs/mongoose'
import { Company, CompanySchema } from './modules/company/schemas/company.schema'

@Module({
  imports: [MongooseModule.forFeature([{ name: Company.name, schema: CompanySchema }])]
})
export class AppModule {}
```

Environment
- MONGODB_URI - connection string for MongoDB

MVP scope
- questionnaire engine, dossier CRUD, template rendering job, document storage, signature adapter.

Next steps
- Add controllers/services for each module and job queue (BullMQ + Redis) for rendering.
