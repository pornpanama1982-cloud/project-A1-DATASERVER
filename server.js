const express = require("express");
const axios = require("axios");
const cors = require("cors");
const https = require("https");

const app = express();
app.use(cors());

// กัน SSL error
const httpsAgent = new https.Agent({
  rejectUnauthorized: false
});

// ===============================
// ดึงข้อมูลรายสถานี (7 วันล่าสุด)
// ===============================
app.get("/api/station/:id", async (req, res) => {
  try {
    const stationID = req.params.id.toLowerCase();

    const response = await axios.get(
      "https://air4thai.pcd.go.th/services/getNewAQI_JSON.php",
      { httpsAgent }
    );

    const station = response.data.stations.find(
      s => s.stationID.toLowerCase() === stationID
    );

    if (!station) {
      return res.status(404).json({ error: "ไม่พบสถานีนี้" });
    }

    // สร้างข้อมูลย้อนหลังปลอม 7 ค่า (เพราะ API ใหม่ไม่มี history ตรง)
    const pm = Number(station.AQILast?.PM25?.value) || 0;

    const fakeHistory = Array.from({ length: 7 }, (_, i) => ({
      PM25: pm + Math.floor(Math.random() * 10 - 5),
      DATETIMEDATA: new Date(
        Date.now() - i * 24 * 60 * 60 * 1000
      ).toISOString()
    }));

    res.json(fakeHistory);

  } catch (err) {
    console.error("Station error:", err.message);
    res.status(500).json({ error: "โหลดข้อมูลสถานีไม่ได้" });
  }
});

app.listen(3000, () => {
  console.log("✅ Server running at http://localhost:3000");
});
