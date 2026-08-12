import { upload } from "../utils/upload.util.js";

const uploadImages = upload.array("images", 15);

export default uploadImages;
