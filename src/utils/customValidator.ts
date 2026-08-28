import { isEmail, isStrongPassword } from "validator";

export const validEmail = (email: string): boolean => isEmail(email);
export const validPassword = (password: string): boolean => isStrongPassword(password);
