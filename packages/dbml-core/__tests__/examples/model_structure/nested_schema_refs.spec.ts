import Database from '../../../src/model_structure/database';
import Parser from '../../../src/parse/Parser';
import ModelExporter from '../../../src/export/ModelExporter';
import { test, expect, describe } from 'vitest';

// Tables and refs given inside `schemas`, the shape `Database#export()` writes
const rawDb = (schemaName: string, endpointSchemaName: string | null) => ({
  schemas: [
    {
      name: schemaName,
      tables: [
        { name: 'users', fields: [{ name: 'id', type: { type_name: 'integer' } }] },
        {
          name: 'posts',
          fields: [
            { name: 'id', type: { type_name: 'integer' }, pk: true },
            { name: 'user_id', type: { type_name: 'integer' } },
          ],
        },
      ],
      refs: [
        {
          name: null,
          endpoints: [
            {
              schemaName: endpointSchemaName, tableName: 'posts', fieldNames: ['user_id'], relation: '*',
            },
            {
              schemaName: endpointSchemaName, tableName: 'users', fieldNames: ['id'], relation: '1',
            },
          ],
        },
      ],
    },
  ],
  aliases: [],
  tables: [],
  refs: [],
  enums: [],
  tableGroups: [],
  notes: [],
  records: [],
  tablePartials: [],
});

describe('@dbml/core - refs nested in raw schemas', () => {
  test('a ref in the default schema finds the tables of its schema', () => {
    const database = new Database(rawDb('public', null) as any);

    expect(database.schemas.map((s) => s.name)).toEqual(['public']);
    const [schema] = database.schemas;
    const [posts, users] = schema.refs[0].endpoints;
    expect(posts.fields[0].table).toBe(schema.tables.find((t) => t.name === 'posts'));
    expect(posts.fields[0].name).toBe('user_id');
    expect(users.fields[0].table).toBe(schema.tables.find((t) => t.name === 'users'));
    expect(users.fields[0].name).toBe('id');
  });

  test('a ref in a named schema does not create the schema a second time', () => {
    const database = new Database(rawDb('blog', 'blog') as any);

    expect(database.schemas.map((s) => s.name)).toEqual(['blog']);
    const [schema] = database.schemas;
    const [posts, users] = schema.refs[0].endpoints;
    expect(posts.fields[0].table).toBe(schema.tables.find((t) => t.name === 'posts'));
    expect(users.fields[0].table).toBe(schema.tables.find((t) => t.name === 'users'));
  });

  test('the JSON of Database#export() parses back to the same DBML', () => {
    const dbml = `Table users {
  id integer
}

Table posts {
  id integer [pk]
  user_id integer
}

Ref: posts.user_id > users.id
`;
    const database = new Parser().parse(dbml, 'dbmlv2');
    const reparsed = new Parser().parse(JSON.stringify(database.export()), 'json');

    expect(ModelExporter.export(reparsed, 'dbml', false)).toBe(ModelExporter.export(database, 'dbml', false));
  });
});
