import * as admin from 'firebase-admin';
import { createCallableCreateExample } from './generated';
import { createExampleHandler } from './callables/example';

admin.initializeApp();

export const createExample = createCallableCreateExample(createExampleHandler);
