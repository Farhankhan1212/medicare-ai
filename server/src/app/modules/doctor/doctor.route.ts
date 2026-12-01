
import express, {
  NextFunction,
  Request,
  Response,
} from "express";

import { DoctorController } from "./doctor.controller";
import { AuthUser } from "../../../enums";
import { auth } from "../../middlewares/auth";
import { CloudinaryHelper } from "../../../helpers/uploadHelper";

const router = express.Router();

// Public doctor list
router.get("/", DoctorController.getAllDoctors);

// Admin doctor list
router.get(
  "/admin/list",
  auth(AuthUser.ADMIN),
  DoctorController.getAllDoctorsForAdmin
);

// Approve or unapprove doctor
router.patch(
  "/:id/approval",
  auth(AuthUser.ADMIN),
  DoctorController.setApproval
);

// Create doctor
router.post("/", DoctorController.createDoctor);

// Get doctor by ID
router.get("/:id", DoctorController.getDoctor);

// Delete doctor
router.delete(
  "/:id",
  auth(AuthUser.DOCTOR),
  DoctorController.deleteDoctor
);

// Update doctor
router.patch(
  "/:id",
  CloudinaryHelper.upload.single("file"),
  auth(AuthUser.DOCTOR),
  (req: Request, res: Response, next: NextFunction) => {
    return DoctorController.updateDoctor(req, res, next);
  }
);

export const DoctorRouter = router;
