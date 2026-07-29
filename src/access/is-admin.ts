import { AccessArgs } from 'payload/types';

function isAdmin({ req: { user } }: AccessArgs<any, any>) {
  return !!user;
  // return !!user?.roles?.includes('admin');
}

export default isAdmin;
