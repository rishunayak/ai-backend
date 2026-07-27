import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRY || "15m" }
  );

  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRY || "7d" }
  );

  return { accessToken, refreshToken };
};

export const registerUser = async (name, email, password) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "Email already registered");
  }

  const user = await User.create({ name, email, password });
  const tokens = generateTokens(user);

  // store refresh token
  user.refreshTokens.push(tokens.refreshToken);
  await user.save({ validateBeforeSave: false });

  return { user, ...tokens };
};

export const loginUser = async (email, password) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const tokens = generateTokens(user);

  user.refreshTokens.push(tokens.refreshToken);
  await user.save({ validateBeforeSave: false });

  return { user, ...tokens };
};

export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(400, "Refresh token is required");
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.refreshTokens.includes(refreshToken)) {
    throw new ApiError(401, "Refresh token not recognized");
  }

  // rotate: remove old, issue new
  user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
  const tokens = generateTokens(user);
  user.refreshTokens.push(tokens.refreshToken);
  await user.save({ validateBeforeSave: false });

  return tokens;
};

export const logoutUser = async (userId, refreshToken) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
  await user.save({ validateBeforeSave: false });
};
