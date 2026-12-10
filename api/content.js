import { handleContent } from '../server/router.js';

export default async function handler(req, res) {
  return handleContent(req, res);
}
