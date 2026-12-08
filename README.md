# ErgoSense — Industry-Grade RULA & REBA Ergonomic Assessment

**ErgoSense** is a production-grade, full-stack web application that performs automated ergonomic risk assessments (**RULA** and **REBA**) from images or live camera captures using computer vision (MediaPipe Pose estimation). 

It is designed to run on **any device** (desktop, tablet, or smartphone) and features **instant QR code sharing** for factory floors, site audits, and ergonomic evaluations.

---

## 🌟 Key Features

1. **Dual Ergonomic Engines**: 
   - **REBA (Rapid Entire Body Assessment)**: Evaluates trunk, neck, legs, upper arms, lower arms, load/force, coupling, and activity.
   - **RULA (Rapid Upper Limb Assessment)**: Focuses on upper limbs, neck, trunk, and muscle/force scores.
2. **Computer Vision Pose Estimation**: Uses MediaPipe to extract 33 anatomical keypoints and compute exact joint angles (trunk flexion, neck inclination, upper arm elevation, elbow flexion).
3. **Cross-Platform Web App**: Mobile-first responsive UI built with Tailwind CSS. Works in any mobile or desktop browser.
4. **QR Code Sharing**: Built-in dynamic QR code generator so safety officers can scan it with their phone camera and instantly run posture assessments on the go.
5. **Visual Overlays & Risk Badging**: Automatically annotates input photos with skeleton lines, joint markers, and color-coded risk alerts (Green, Orange, Red).

---

## 📂 Project Structure

```text
VisionREBA-main/
├── app/
│   ├── engines/
│   │   ├── __init__.py
│   │   ├── pose.py       # MediaPipe pose estimation & skeleton drawing
│   │   ├── reba.py       # Complete REBA scoring engine & lookup tables
│   │   └── rula.py       # Complete RULA scoring engine & lookup tables
│   ├── main.py           # FastAPI backend server & API routes
│   └── static/
│       └── index.html    # Mobile-first Tailwind CSS frontend UI
├── requirements.txt      # Python dependencies
├── run.sh                # Startup script
└── README.md             # Documentation
```

---

## 🚀 How to Run

### 1. Install Dependencies
```bash
pip3 install -r requirements.txt
```

### 2. Start the Server
```bash
bash run.sh
```
*(Or manually run: `uvicorn app.main:app --host 0.0.0.0 --port 8000`)*

### 3. Access the App
- **Desktop**: Open your browser at `http://localhost:8000`
- **Mobile / Any Device**: Click the **"Mobile QR Code"** button in the top navigation bar to display the QR code, scan it with your phone camera, and use it instantly!

---

## 📄 License
MIT License.
