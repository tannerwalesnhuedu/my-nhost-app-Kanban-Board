import { gql, useMutation } from '@apollo/client';

const UPDATE_BOARD_POSITION = gql`
  mutation UpdateBoardPosition($id: uuid!, $position: Int!) {
    update_boards_by_pk(pk_columns: { id: $id }, _set: { position: $position }) {
      id
      position
    }
  }
`;

export function useUpdateBoardPosition() {
  return useMutation(UPDATE_BOARD_POSITION);
}
