import { gql } from '@apollo/client';

export const GET_BOARDS = gql`
  query GetBoards {
    boards(order_by: { position: asc }) {
      id
      name
      position
      columns(order_by: { position: asc }) {
        id
        name
        position
        cards(order_by: { position: asc }) {
          id
          content
          position
        }
      }
    }
  }
`;

export const CREATE_CARD = gql`
  mutation CreateCard($columnId: uuid!, $content: String!, $position: Int!) {
    insert_cards_one(object: {
      column_id: $columnId,
      content: $content,
      position: $position
    }) {
      id
      content
      position
      column_id
    }
  }
`;

export const MOVE_CARD = gql`
  mutation MoveCard($id: uuid!, $columnId: uuid!, $position: Int!) {
    update_cards_by_pk(
      pk_columns: { id: $id }
      _set: { column_id: $columnId, position: $position }
    ) {
      id
    }
  }
`;
