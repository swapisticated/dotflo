export type Timer = ReturnType<typeof setTimeout>;
export const clr = (t: Timer | undefined) => {
  if (t !== undefined) {
    clearTimeout(t);
  }
};
