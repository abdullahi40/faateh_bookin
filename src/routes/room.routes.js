import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import uploadImages from "../middleware/upload.middleware.js";
import {
  listRooms,
  getRoom,
  createRoom,
  updateRoom,
  deleteRoom,
  uploadRoomImages,
  deleteRoomImage,
  setPrimaryRoomImage,
} from "../controllers/room.controller.js";
const router = express.Router();
router.get("/hotels/:hotelId/rooms", listRooms);
router.get("/hotels/:hotelId/rooms/:roomId", getRoom);
router.post(
  "/host/hotels/:hotelId/rooms",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  uploadImages,
  createRoom
);
router.patch(
  "/host/hotels/:hotelId/rooms/:roomId",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  uploadImages,
  updateRoom
);
router.delete(
  "/host/hotels/:hotelId/rooms/:roomId",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  deleteRoom
);
// router.post(
//   "/host/rooms/:roomId/images",
//   authenticate,
//   authorize(["HOST", "ADMIN"]),
//   uploadImages,
//   uploadRoomImages
// );
router.delete(
  "/host/rooms/:roomId/images/:imageId",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  deleteRoomImage
);
router.patch(
  "/host/rooms/:roomId/images/:imageId/primary",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  setPrimaryRoomImage
);
export default router;
