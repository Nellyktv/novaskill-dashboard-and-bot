export interface MessageContext {
  message?: {
    chat: { id: number };
    text?: string;
  };
  reply: (text: string) => Promise<unknown>;
}
