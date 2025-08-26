import { gql, useMutation } from '@apollo/client';

const UPDATE_COLUMN_POSITION = gql`
  mutation UpdateColumnPosition($id: uuid!, $position: Int!) {
    update_columns_by_pk(
      pk_columns: { id: $id }
      _set: { position: $position }
    ) {
      id
    
      position
    }
  }
`;

export function useUpdateColumnPosition() {
  return useMutation(UPDATE_COLUMN_POSITION);
}