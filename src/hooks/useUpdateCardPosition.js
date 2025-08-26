import { gql, useMutation } from '@apollo/client';

const UPDATE_CARD_POSITION = gql`
  mutation UpdateCardPosition($id: uuid!, $column_id: uuid!, $position: Int!) {
    update_cards_by_pk(
      pk_columns: { id: $id }
      _set: { column_id: $column_id, position: $position }
    ) {
      id
      column_id
      position
    }
  }
`;

export function useUpdateCardPosition() {
  return useMutation(UPDATE_CARD_POSITION);
}