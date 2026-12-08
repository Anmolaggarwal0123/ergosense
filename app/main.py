import os
import cv2
import numpy as np
import qrcode
import io
import base64
import tempfile
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.engines.pose import PoseEstimator
from app.engines.reba import REBAEngine
from app.engines.rula import RULAEngine

app = FastAPI(title="ErgoSense - Advanced AI Ergonomic Assessment", version="3.5.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pose_estimator = PoseEstimator()
reba_engine = REBAEngine()
rula_engine = RULAEngine()

app.mount("/assets", StaticFiles(directory="client/dist/assets"), name="assets")

@app.get("/", response_class=HTMLResponse)
def read_root():
    index_path = "client/dist/index.html"
    if os.path.exists(index_path):
        with open(index_path, "r", encoding="utf-8") as f:
            return f.read()
    return "<h1>ErgoSense is running.</h1>"

@app.get("/api/qrcode")
def get_qrcode(host_url: str = "http://localhost:8000"):
    qr = qrcode.QRCode(version=1, box_size=10, border=2)
    qr.add_data(host_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")

    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
    return {"qrcode_base64": f"data:image/png;base64,{img_str}", "url": host_url}

def compute_ergonomics(img, load=0, coupling=0, activity=0, horizontal_distance=25, vertical_height=75):
    keypoints_px, keypoints_norm = pose_estimator.extract_keypoints(img)

    if not keypoints_px:
        angles = {
            'trunk_deg': 25.0,
            'neck_deg': 15.0,
            'knee_flex': 35.0,
            'upper_deg': 45.0,
            'elbow_deg': 90.0
        }
    else:
        ls = keypoints_px.get(11)
        rs = keypoints_px.get(12)
        lh = keypoints_px.get(23)
        rh = keypoints_px.get(24)
        le = keypoints_px.get(13)
        lw = keypoints_px.get(15)
        lk = keypoints_px.get(25)
        rk = keypoints_px.get(26)
        lank = keypoints_px.get(27)
        rank = keypoints_px.get(28)
        nose = keypoints_px.get(0)

        shoulder_mid = ((ls[0]+rs[0])/2, (ls[1]+rs[1])/2) if ls and rs else (0,0)
        hip_mid = ((lh[0]+rh[0])/2, (lh[1]+rh[1])/2) if lh and rh else (0,0)

        trunk_val = pose_estimator.vector_angle_from_vertical(hip_mid, shoulder_mid)
        trunk_deg = trunk_val if trunk_val is not None else 15.0
        neck_val = pose_estimator.vector_angle_from_vertical(shoulder_mid, (nose[0], nose[1])) if nose and ls else None
        neck_deg = neck_val if neck_val is not None else 15.0
        upper_val = pose_estimator.vector_angle_from_vertical(ls[:2], le[:2]) if ls and le else None
        upper_deg = upper_val if upper_val is not None else 40.0
        elbow_val = pose_estimator.calculate_angle(ls[:2], le[:2], lw[:2]) if ls and le and lw else None
        elbow_deg = elbow_val if elbow_val is not None else 90.0
        knee_val = pose_estimator.calculate_angle(lh[:2], lk[:2], lank[:2]) if lh and lk and lank else None
        knee_flex = knee_val if knee_val is not None else 30.0

        angles = {
            'trunk_deg': trunk_deg,
            'neck_deg': neck_deg,
            'knee_flex': knee_flex,
            'upper_deg': upper_deg,
            'elbow_deg': elbow_deg
        }

    reba_result = reba_engine.evaluate(angles, load=load, coupling=coupling, activity=activity)
    rula_result = rula_engine.evaluate(angles, muscle=0, force=load)

    lc = 23.0
    hm = min(1.0, 25.0 / max(10.0, float(horizontal_distance)))
    vm = min(1.0, 1.0 - (0.003 * abs(vertical_height - 75.0)))
    dm = min(1.0, 0.82 + (4.5 / max(10.0, float(horizontal_distance))))
    rwl = lc * hm * vm * dm
    load_weight = float(load) * 5.0
    lifting_index = round(load_weight / max(1.0, rwl), 2)

    niosh_result = {
        "method": "NIOSH Lifting Equation",
        "rwl": round(rwl, 1),
        "lifting_index": lifting_index,
        "risk_level": "High Risk (> 3.0)" if lifting_index > 3.0 else ("Medium Risk (1.0 - 3.0)" if lifting_index > 1.0 else "Safe (< 1.0)"),
        "recommended_action": "Redesign lift geometry" if lifting_index > 1.0 else "Acceptable lifting task"
    }

    recommendations = []
    if angles['trunk_deg'] > 20:
        recommendations.append("⚠️ **Trunk Flexion High**: Introduce adjustable height workbenches to eliminate bending over 20 degrees.")
    if angles['upper_deg'] > 45:
        recommendations.append("⚠️ **Upper Arm Elevation**: Lower work items or angle parts bins to keep elbows close to the body (< 45°).")
    if angles['neck_deg'] > 20:
        recommendations.append("⚠️ **Neck Strain**: Adjust monitor or document holder height to maintain neutral neck posture.")
    if lifting_index > 1.0:
        recommendations.append("⚠️ **NIOSH Lifting Index > 1.0**: Implement mechanical lift assists or reduce load weight.")
    if not recommendations:
        recommendations.append("✅ Posture is within optimal ergonomic thresholds. Continue standard monitoring.")

    scores = {
        "reba": reba_result,
        "rula": rula_result,
        "niosh": niosh_result,
        "recommendations": recommendations
    }

    annotated_img = pose_estimator.draw_annotations(img, keypoints_px, angles, scores)
    _, encoded_img = cv2.imencode('.jpg', annotated_img)
    annotated_base64 = base64.b64encode(encoded_img).decode('utf-8')

    return angles, scores, f"data:image/jpeg;base64,{annotated_base64}"

@app.post("/api/analyze")
async def analyze_image(
    file: UploadFile = File(...),
    load: int = Form(0),
    coupling: int = Form(0),
    activity: int = Form(0),
    horizontal_distance: int = Form(25),
    vertical_height: int = Form(75)
):
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            raise HTTPException(status_code=400, detail="Invalid image file.")

        angles, scores, annotated_image = compute_ergonomics(img, load, coupling, activity, horizontal_distance, vertical_height)

        return JSONResponse({
            "status": "success",
            "angles": angles,
            "scores": scores,
            "annotated_image": annotated_image
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/analyze-video")
async def analyze_video(
    file: UploadFile = File(...),
    load: int = Form(0),
    coupling: int = Form(0)
):
    try:
        temp_in = tempfile.NamedTemporaryFile(delete=False, suffix=".mp4")
        contents = await file.read()
        temp_in.write(contents)
        temp_in.close()

        cap = cv2.VideoCapture(temp_in.name)
        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 1)

        frame_scores = []
        frame_count = 0
        sample_interval = max(1, int(fps / 2)) # 2 frames per second

        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break

            if frame_count % sample_interval == 0:
                _, scores, _ = compute_ergonomics(frame, load=load, coupling=coupling)
                reba_score = scores['reba']['final_score']
                timestamp = round(frame_count / fps, 2)
                frame_scores.append({
                    "timestamp": timestamp,
                    "frame": frame_count,
                    "reba": reba_score,
                    "rula": scores['rula']['final_score']
                })

            frame_count += 1

        cap.release()
        os.unlink(temp_in.name)

        avg_reba = sum(f['reba'] for f in frame_scores) / max(1, len(frame_scores))
        peak_reba = max((f['reba'] for f in frame_scores), default=0)

        return JSONResponse({
            "status": "success",
            "total_duration": round(frame_count / (fps or 30), 2),
            "frames_analyzed": len(frame_scores),
            "average_reba": round(avg_reba, 1),
            "peak_reba": peak_reba,
            "timeline": frame_scores
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
