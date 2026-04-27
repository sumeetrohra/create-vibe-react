import type { ZodTypeAny } from 'zod';

export type TCallableKind = 'query' | 'mutation';

export type TCallableDef<I extends ZodTypeAny = ZodTypeAny, O extends ZodTypeAny = ZodTypeAny> = {
  name: string;
  kind: TCallableKind;
  input: I;
  output: O;
};

export const defineCallable = <I extends ZodTypeAny, O extends ZodTypeAny>(
  def: TCallableDef<I, O>,
): TCallableDef<I, O> => def;
