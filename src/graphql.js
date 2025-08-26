// src/graphql.js
import { gql } from "@apollo/client";

/* ---------------------------------- Query --------------------------------- */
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

/* -------------------------- Batch reindex (update_many) ------------------- */
export const UPDATE_BOARDS_ORDER_MANY = gql`
  mutation UpdateBoardsOrderMany($updates: [boards_updates!]!) {
    update_boards_many(updates: $updates) {
      affected_rows
    }
  }
`;

export const UPDATE_COLUMNS_ORDER_MANY = gql`
  mutation UpdateColumnsOrderMany($updates: [columns_updates!]!) {
    update_columns_many(updates: $updates) {
      affected_rows
    }
  }
`;

export const UPDATE_CARDS_ORDER_MANY = gql`
  mutation UpdateCardsOrderMany($updates: [cards_updates!]!) {
    update_cards_many(updates: $updates) {
      affected_rows
    }
  }
`;

/* ------------------------- Foreign-key “move” updates --------------------- */
export const MOVE_COLUMN_TO_BOARD = gql`
  mutation MoveColumnToBoard($id: uuid!, $board_id: uuid!) {
    update_columns_by_pk(pk_columns: { id: $id }, _set: { board_id: $board_id }) {
      id
      board_id
    }
  }
`;

export const MOVE_CARD_TO_COLUMN = gql`
  mutation MoveCardToColumn($id: uuid!, $column_id: uuid!) {
    update_cards_by_pk(pk_columns: { id: $id }, _set: { column_id: $column_id }) {
      id
      column_id
    }
  }
`;

/* --------------------------------- Creates -------------------------------- */
export const CREATE_COLUMN = gql`
  mutation CreateColumn($name: String!, $board_id: uuid!, $order: Int!) {
    insert_columns_one(object: { name: $name, board_id: $board_id, order: $order }) {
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
`;

export const CREATE_CARD = gql`
  mutation CreateCard($column_id: uuid!, $title: String!, $order: Int!) {
    insert_cards_one(object: { column_id: $column_id, title: $title, order: $order }) {
      id
      title
      order
      column_id
    }
  }
`;
