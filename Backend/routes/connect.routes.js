import express from "express";
import {
  getProviders,
  getConnectedDevices,
  connectDevice,
  disconnectDevice,
  getDemoActivityFeed,
  simulatePhysioCareConnection,
} from "../controllers/connect.controller.js";

const router = express.Router();

// Catalog of 14 supported wearable ecosystems
router.get("/providers", getProviders);
router.get("/demo-feed", getDemoActivityFeed);

// Patient connected devices
router.get("/devices", getConnectedDevices);
router.post("/devices", connectDevice);
router.post("/demo/physiocare-connect", simulatePhysioCareConnection);
router.delete("/devices", disconnectDevice);
router.delete("/devices/:provider", disconnectDevice);

export default router;

