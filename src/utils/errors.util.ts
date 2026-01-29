import { NextFunction, Request, Response } from 'express'

import { sendResponse } from './response.utils'


export const errorToString = (error: unknown) => JSON.stringify(errorToObject(error), null, 2)

/* eslint-disable @typescript-eslint/no-explicit-any */
const errorToObject = (error: unknown) => ({
    raw: JSON.stringify(error),
    message: (error as any)?.message,
    name: (error as any)?.name,
    stack: (error as any)?.stack,
})

/* eslint-disable no-redeclare */
export function errorWrap(
    fn: (req: Request, res: Response) => Promise<any> | void,
    errorMessage: string
): any
export function errorWrap(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<any> | void,
    errorMessage: string
): any
export function errorWrap(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<any> | void,
    errorMessage: string
) {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            return await fn(req , res, next)
        } catch (e: any) {
            // logger.error(errorToObject(e))
            return sendResponse(
                res,
                400,
                `Error wrapped: ${errorMessage}: ${e?.message}`,
                errorToObject(e)
            )
        }
    }
}