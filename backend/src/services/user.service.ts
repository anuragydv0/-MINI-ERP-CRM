import prisma from "../config/database.js";

export const getAssignableUsers = async () => {
  return prisma.user.findMany({
    where: {
      role: {
        in: ["ADMIN", "SALES"],
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
    orderBy: {
      name: "asc",
    },
  });
};
