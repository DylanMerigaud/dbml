import type Element from '../../../types/model_structure/element';
import type Schema from '../../../types/model_structure/schema';
import type Field from '../../../types/model_structure/field';
import type Check from '../../../types/model_structure/check';
import type Endpoint from '../../../types/model_structure/endpoint';
import type EnumValue from '../../../types/model_structure/enumValue';
import type Index from '../../../types/model_structure/indexes';
import type IndexColumn from '../../../types/model_structure/indexColumn';

export function ids (
  element: Element,
  schema: Schema,
  field: Field,
  check: Check,
  endpoint: Endpoint,
  enumValue: EnumValue,
  index: Index,
  indexColumn: IndexColumn,
): number[] {
  return [element.id, schema.id, field.id, check.id, endpoint.id, enumValue.id, index.id, indexColumn.id];
}
