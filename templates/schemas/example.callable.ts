import { z } from 'zod';
import { defineCallable } from './define-callable';

export default defineCallable({
  name: 'createExample',
  kind: 'mutation',
  input: z.object({
    title: z.string().min(1),
  }),
  output: z.object({
    id: z.string(),
    title: z.string(),
  }),
});
