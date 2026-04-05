export const config = {
  port: parseInt(process.env.PORT || "3001", 10),
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  accessTokenExpiry: "15m",
  refreshTokenExpiry: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
};
