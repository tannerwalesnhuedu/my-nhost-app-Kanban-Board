import { gql, useQuery } from '@apollo/client';

const GET_BOARDS = gql`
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

export function useBoardsQuery() {
  return useQuery(GET_BOARDS);
}