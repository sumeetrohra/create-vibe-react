import type { TCreateExampleHandler } from '../generated';

export const createExampleHandler: TCreateExampleHandler = async (input) => {
  return {
    id: `example_${Date.now()}`,
    title: input.title,
  };
};
