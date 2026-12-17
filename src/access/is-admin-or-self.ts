import { AccessArgs } from 'payload/config';

function isAdminOrSelf({ req: { user } }: AccessArgs) {
  // Need to be logged in
  if (user) {
    return true;

    // TODO: implement this
    // If user has role of 'admin'
    // if (user.roles?.includes('admin')) {
    //   return true;
    // }

    // // If any other type of user, only provide access to themselves
    // return {
    //   id: {
    //     equals: user.id,
    //   },
    // };
  }

  // Reject everyone else
  return false;
}

export default isAdminOrSelf;
