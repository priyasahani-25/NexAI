import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';

export interface AuthRequest extends Request {
  user?: IUser;
}

export const protect = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  let token: string = '';

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = ((req.headers.authorization as string).split(' ')[1]) as string;

      const decoded = jwt.verify(token, (process.env.JWT_SECRET as string) || 'secret') as any;

      req.user = await User.findById(decoded.id).select('-password') as IUser;

      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};
