import express from 'express';

import { errorWrap } from '../utils/errors.util';

const router = express.Router();

// router.get("/:id", errorWrap(get, "Could not get user"));
// router.post("/", errorWrap(create, "Could not create user"));

export default router;
