import { handleStream } from '../server/router.js';

export default function handler(req, res) {
  return handleStream(req, res);
}
