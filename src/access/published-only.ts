import { AccessArgs } from 'payload/config';

function publishedOnly({ req: { user } }: AccessArgs) {
  if (user?.roles?.includes('admin')) {
    return true;
  }

  return {
    _status: {
      equals: 'published',
    },
  };
}

export default publishedOnly;
