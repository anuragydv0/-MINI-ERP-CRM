import { type Request, type Response } from "express";
import { getAssignableUsers } from "../services/user.service.js";

export const getAssignableUsersController = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const users = await getAssignableUsers();

    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Get assignable users error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
