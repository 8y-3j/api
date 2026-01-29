import { Request, Response, NextFunction } from 'express';
import { Validator } from "node-input-validator";

export const PayloadMustBeEncoded = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validator = new Validator(req.body, {
      data: "required|string",
    });
    const isValid = await validator.check();
    if (!isValid) {
      throw new Error("Please submit valid data!");
    }
    next();
  } catch (error) {
    let message = 'unknown error!';
    if (error instanceof Error) {
      message = error.message;
    }
    return res.status(400).json({
      status: false,
      message,
    });
  }
}