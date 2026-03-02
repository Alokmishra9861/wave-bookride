import User from "../../models/User.js";
import bcrypt from "bcryptjs";
import generateToken from "../../utils/generateToken.js";
import uploadToCloudinary from "../../utils/uploadToCloudinary.js";

export async function registerDriver(req, res) {
  try {
    const {
      firstName,
      lastName,
      username,
      email,
      phone,
      password,
      designation,
      zones,
      commissionType,
      commissionValue,

      addressLine1,
      addressLine2,
      city,
      state,
      pincode,

      aadhaarNumber,
      panNumber,
    } = req.body;

    // ✅ Basic validation
    if (
      !firstName ||
      !phone ||
      !password ||
      !designation ||
      !zones ||
      !aadhaarNumber ||
      !panNumber
    ) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    // ✅ Parse zones safely
    const parsedZones = typeof zones === "string" ? zones.split(",") : zones;

    // ✅ Check duplicate user
    const exists = await User.findOne({
      $or: [{ phone }, { email }, { username }],
    });

    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // ✅ Check duplicate Aadhaar / PAN
    const kycExists = await User.findOne({
      $or: [{ aadhaarNumber }, { panNumber }],
    });

    if (kycExists) {
      return res.status(400).json({
        message: "Aadhaar or PAN already registered",
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    // ✅ Upload documents to Cloudinary (safe helper)
    const documents = {};

    const uploadIfExists = async (key, folder) => {
      if (!req.files?.[key]) return;
      const result = await uploadToCloudinary(req.files[key][0], folder);
      documents[key] = result.secure_url;
    };

    await uploadIfExists("aadhaarImage", "drivers/aadhaar");
    await uploadIfExists("panImage", "drivers/pan");
    await uploadIfExists("passportPhoto", "drivers/passport");
    await uploadIfExists("companyCertificate", "drivers/company");

    const driver = await User.create({
      firstName,
      lastName,
      username,
      email,
      phone,
      password: hashed,
      role: "driver",

      designation,
      zones: parsedZones,
      commissionType,
      commissionValue,

      address: {
        addressLine1,
        addressLine2,
        city,
        state,
        pincode,
      },

      aadhaarNumber,
      panNumber,
      documents,

      driverStatus: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Driver registered, waiting for admin approval",
      driverId: driver._id,
      token: generateToken(driver),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function loginDriver(req, res) {
  try {
    const { phone, password } = req.body;
    const driver = await User.findOne({ phone, role: "driver" }).select(
      "+password",
    );

    if (!driver) return res.status(404).json({ message: "Driver not found" });

    if (driver.driverStatus !== "approved") {
      return res.status(403).json({ message: "Driver not approved by admin" });
    }

    const isMatch = await bcrypt.compare(password, driver.password);

    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    // ✅ Remove password before sending response
    driver.password = undefined;

    res.json({ token: generateToken(driver), driver });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export default { registerDriver, loginDriver };
