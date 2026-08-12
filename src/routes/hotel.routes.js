import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import uploadImages from "../middleware/upload.middleware.js";
import {
  listHotels,
  getHotel,
  createHotel,
  updateHotel,
  deleteHotel,
  uploadHotelImages,
  deleteHotelImage,
  setPrimaryHotelImage,
  reorderHotelImages,
} from "../controllers/hotel.controller.js";

const router = express.Router();
router.get("/", listHotels);
router.get("/:hotelId", getHotel);
router.post(
  "/",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  uploadImages,
  createHotel
);
router.patch(
  "/:hotelId",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  uploadImages,
  updateHotel
);
router.delete(
  "/:hotelId",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  deleteHotel
);
// router.post(
//   "/:hotelId/images",
//   authenticate,
//   authorize(["HOST", "ADMIN"]),
//   uploadImages,
//   uploadHotelImages
// );
router.delete(
  "/:hotelId/images/:imageId",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  deleteHotelImage
);
router.patch(
  "/:hotelId/images/:imageId/primary",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  setPrimaryHotelImage
);
router.patch(
  "/:hotelId/images/reorder",
  authenticate,
  authorize(["HOST", "ADMIN"]),
  reorderHotelImages
);
export default router;
