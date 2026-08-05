import { Elysia, t } from 'elysia';
import { registerUser, loginUser } from '../services/users-service';

export const usersRoute = new Elysia({ prefix: '/api/users' })
  .post(
    '/',
    async ({ body, set }) => {
      const result = await registerUser(body);
      set.status = result.statusCode;
      if (!result.success) {
        return { error: result.error };
      }
      return { data: result.data };
    },
    {
      body: t.Object({
        name: t.String(),
        email: t.String(),
        password: t.String(),
      }),
    }
  )
  .post(
    '/login',
    async ({ body, set }) => {
      const result = await loginUser(body);
      set.status = result.statusCode;
      if (!result.success) {
        return { error: result.error };
      }
      return { data: result.data };
    },
    {
      body: t.Object({
        email: t.String(),
        password: t.String(),
      }),
    }
  );
