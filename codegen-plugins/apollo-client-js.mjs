import { plugin as tsPlugin } from '@graphql-codegen/typescript-react-apollo';

export const plugin = async (schema, documents, config) => {
  const output = await tsPlugin(schema, documents, {
    ...config,
    withHooks: true,
    withComponent: false,
    withHOC: false,
  });

  return output
    .replace(/: [a-zA-Z0-9_<>{}\[\]| ,?]+;/g, ';')
    .replace(/ as const/g, '')
    .replace(/import type/g, 'import')
    .replace(/: void/g, '')
    .replace(/: any/g, '');
};
