import { AccessArgs } from 'payload/config';

/**
 * Logged-in (admin) users see everything, including drafts.
 * Anonymous requests only see published documents.
 */
function publishedOnly({ req: { user } }: AccessArgs) {
  if (user) {
    return true;
  }

  return {
    _status: {
      equals: 'published',
    },
  };
}

export default publishedOnly;
