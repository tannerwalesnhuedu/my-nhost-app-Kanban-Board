import { gql } from "@apollo/client";

export const GET_BOARDS = gql`
  query GetBoards {
    boards(order_by: { order: asc }) {
      id
      name
      order
      columns(order_by: { order: asc }) {
        id
        name
        order
        board_id
        cards(order_by: { order: asc }) {
          id
          title
          order
          column_id
        }
      }
    }
  }
`;
