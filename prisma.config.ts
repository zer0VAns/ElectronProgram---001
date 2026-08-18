import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'database/schema/schema.prisma',
  datasource: {
    url: 'file:./database/database.db'
  }
})