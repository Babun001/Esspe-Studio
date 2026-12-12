export interface Box {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface Margins {
  first: Box;
  rest: Box;
}

export type PageKey = keyof Margins;