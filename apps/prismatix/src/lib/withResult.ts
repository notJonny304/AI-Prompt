// Classic's streaming caller, over a Start function that streams: the chunks to iterate, then `result`, what the
// handler returned. As on classic, a failure partway ends the loop quietly, so the code after it still runs, and fails
// `result`; a call that fails outright throws at the loop.
export const withResult = <Chunk, Result>(
  call: Promise<AsyncGenerator<Chunk, Result, unknown>>,
): AsyncIterable<Chunk> & { result: Promise<Result> } => {
  let settle!: { resolve: (value: Result) => void; reject: (error: unknown) => void };
  const result = new Promise<Result>((resolve, reject) => {
    settle = { resolve, reject };
  });
  // A page that never reads `result` leaves its failure unhandled, which the browser reports as an error.
  result.catch(() => undefined);
  return {
    result,
    async *[Symbol.asyncIterator]() {
      let chunks: AsyncIterator<Chunk, Result>;
      try {
        // In the browser a streaming call resolves to an async iterable with no `next` of its own.
        chunks = (await call)[Symbol.asyncIterator]();
      } catch (error) {
        settle.reject(error);
        throw error;
      }
      try {
        for (let step = await chunks.next(); ; step = await chunks.next()) {
          if (step.done) return settle.resolve(step.value);
          yield step.value;
        }
      } catch (error) {
        settle.reject(error);
      }
    },
  };
};
